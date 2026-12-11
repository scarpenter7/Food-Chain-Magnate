#!/usr/bin/env python3
"""
Runs every ComfyUI prompt in docs/comfy-prompts.json (Part 5 of the art prompts: icons and small designs)
through a local ComfyUI, and saves several tries of each so the best can be picked.

Run it on the PC that has ComfyUI open:

    python scripts/art/comfy_batch.py                     # everything, four seeds each
    python scripts/art/comfy_batch.py --only food-        # just the food and drink icons
    python scripts/art/comfy_batch.py --seeds 8 --only icon-cash

Pictures land in art/comfy-raw/<file>-s<seed>.png. Copy the one you like to art/midjourney/<file>.png
(the build cuts it out of its white backdrop). A try that is already on disk is skipped, so a stopped run picks up
where it left off. Seeds come from the file name, so a rerun makes the same pictures.

Needs nothing but Python 3. ComfyUI Desktop listens on port 8000, the portable build on 8188: both are tried.
The checkpoint defaults to SDXL base 1.0; pass --checkpoint with a file name from ComfyUI's models/checkpoints to use another.
"""
import argparse, json, os, sys, time, urllib.error, urllib.parse, urllib.request, uuid, zlib

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')


def workflow(s, prompt, negative, seed, prefix, cfg=None):
    """The plain SDXL text-to-image graph, in ComfyUI's API format."""
    return {
        '4': {'class_type': 'CheckpointLoaderSimple', 'inputs': {'ckpt_name': s['checkpoint']}},
        '5': {'class_type': 'EmptyLatentImage', 'inputs': {'width': s['width'], 'height': s['height'], 'batch_size': 1}},
        '6': {'class_type': 'CLIPTextEncode', 'inputs': {'text': prompt, 'clip': ['4', 1]}},
        '7': {'class_type': 'CLIPTextEncode', 'inputs': {'text': negative, 'clip': ['4', 1]}},
        '3': {'class_type': 'KSampler', 'inputs': {'seed': seed, 'steps': s['steps'], 'cfg': cfg or s['cfg'], 'sampler_name': s['sampler'],
                                                   'scheduler': s['scheduler'], 'denoise': 1.0, 'model': ['4', 0],
                                                   'positive': ['6', 0], 'negative': ['7', 0], 'latent_image': ['5', 0]}},
        '8': {'class_type': 'VAEDecode', 'inputs': {'samples': ['3', 0], 'vae': ['4', 2]}},
        '9': {'class_type': 'SaveImage', 'inputs': {'filename_prefix': prefix, 'images': ['8', 0]}},
    }


def call(server, path, body=None):
    req = urllib.request.Request(server + path, data=json.dumps(body).encode() if body is not None else None,
                                 headers={'Content-Type': 'application/json'} if body is not None else {})
    with urllib.request.urlopen(req, timeout=30) as r:
        data = r.read()
    return json.loads(data) if data[:1] in (b'{', b'[') else data


def find_server(given):
    for server in ([given] if given else ['http://127.0.0.1:8000', 'http://127.0.0.1:8188']):
        try:
            call(server, '/system_stats')
            return server.rstrip('/')
        except (urllib.error.URLError, OSError):
            pass
    sys.exit('No ComfyUI answered (tried ports 8000 and 8188). Open ComfyUI, or pass --server http://host:port.')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--server', help='ComfyUI address, for example http://127.0.0.1:8000')
    ap.add_argument('--only', default='', help='only files whose name starts with this, for example food- or icon-cash')
    ap.add_argument('--seeds', type=int, help='tries per picture (default from the prompts file: 4)')
    ap.add_argument('--checkpoint', help='checkpoint file name in ComfyUI (default sd_xl_base_1.0.safetensors)')
    ap.add_argument('--out', default=os.path.join(ROOT, 'art', 'comfy-raw'))
    a = ap.parse_args()

    spec = json.load(open(os.path.join(ROOT, 'docs', 'comfy-prompts.json')))
    s = dict(spec['settings'])
    if a.seeds: s['seeds'] = a.seeds
    if a.checkpoint: s['checkpoint'] = a.checkpoint
    items = [i for i in spec['items'] if i['file'].startswith(a.only)]
    if not items: sys.exit(f'No prompt matches --only {a.only!r}.')
    server = find_server(a.server)
    os.makedirs(a.out, exist_ok=True)
    client = uuid.uuid4().hex
    jobs = []
    for item in items:
        base = zlib.crc32(item['file'].encode())
        for k in range(s['seeds']):
            seed = (base + k * 7919) % (2 ** 32)
            dest = os.path.join(a.out, f"{item['file']}-s{seed}.png")
            if os.path.exists(dest): continue
            r = call(server, '/prompt', {'prompt': workflow(s, item['prompt'], item.get('negative', spec['negative']), seed, f"fcm/{item['file']}", item.get('cfg')),
                                         'client_id': client})
            jobs.append((r['prompt_id'], dest))
    print(f'{len(jobs)} pictures queued on {server} ({len(items)} prompts, {s["seeds"]} seeds each, already-made ones skipped).')

    done, count = 0, len(jobs)
    while jobs:
        waiting = []
        for pid, dest in jobs:
            hist = call(server, f'/history/{pid}').get(pid)
            if not hist:
                waiting.append((pid, dest)); continue
            for node in hist.get('outputs', {}).values():
                for img in node.get('images', []):
                    q = urllib.parse.urlencode({'filename': img['filename'], 'subfolder': img.get('subfolder', ''), 'type': img.get('type', 'output')})
                    data = call(server, f'/view?{q}')
                    open(dest + '.tmp', 'wb').write(data)
                    os.replace(dest + '.tmp', dest)
            done += 1
            print(f'\r{done}/{count}', end='', flush=True)
        jobs = waiting
        if jobs: time.sleep(1)
    print(f'\nSaved under {os.path.relpath(a.out)}. Copy the best of each to art/midjourney/<name>.png, then run scripts/art/build_art.py.')


if __name__ == '__main__':
    main()
