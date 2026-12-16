# Custom Mermaid in the deployed Kroki companion

The running local image `kroki-mermaid:ishikawa-b9d489427` uses Mermaid 12.2.0 from commit
`b9d489427e2c2e4b49ed9ac2a669e5398b01d7d9`, including eliminated Ishikawa labels, automatic label
spacing, and the `ishikawa.labelSpacing` setting.

Its base is the exact image used by the inspected local Kroki deployment:

```text
yuzutech/kroki-mermaid@sha256:2fd07c6ef9ef99e59c288f125fdb411188569237544f7db8d69935a2d7efa08d
```

The deployed image was referenced as `latest`, not a numbered release. Pinning its digest preserves
its Kroki server, Chromium, fonts, security/network policies, entrypoint, and non-root runtime user.
Only the Mermaid browser ESM entrypoint and its matching chunks are replaced. Existing tidy-tree
layout assets, icons, and the HTML entrypoint are retained. The inspected base package metadata lists
Mermaid 12.1.0; the replacement is the custom 12.2.0 build, not a backport to 12.1.0.

## Rebuild

From the Mermaid repository root, using the Node and pnpm versions required by `AGENTS.md`:

```sh
pnpm build:esbuild
docker build --pull=false \
  --build-arg MERMAID_REVISION="$(git rev-parse HEAD)" \
  -f scripts/kroki/Dockerfile \
  -t kroki-mermaid:ishikawa-b9d489427 \
  packages/mermaid/dist
```

The build context is the compiled `dist` directory, not the repository root. Copying only
`mermaid.esm.min.mjs` without its chunks will break lazy-loaded diagrams. For another base image,
pass `--build-arg KROKI_MERMAID_BASE=<image-or-digest>` and verify that it uses the same asset paths
and `kroki` user. Use a new image tag for a different Mermaid commit.

This image was built and tested for `linux/amd64`. The pinned base digest is the inspected local
image; do not assume it supports other architectures.

## Use with the existing local deployment

The local Compose file already points to the new image. On another checkout that uses a different
image tag, the override changes only the Mermaid companion and prevents Docker from pulling the
locally built tag.

```sh
docker compose \
  -f /home/nick-lott/scratch/kroki/docker-compose.yml \
  -f /home/nick-lott/scratch/mermaid/scripts/kroki/compose.override.yaml \
  up -d --no-deps mermaid
```

The service name stays `mermaid`, so the Kroki gateway's existing `KROKI_MERMAID_HOST=mermaid`
remains valid. Do not substitute this companion for the main `yuzutech/kroki` image.

To roll back locally, restore `image: kroki-mermaid:ishikawa-0e65e3434` in the deployment's Compose
file, then recreate the companion without the override:

```sh
docker compose -f /home/nick-lott/scratch/kroki/docker-compose.yml up -d --no-deps mermaid
```

## Transfer to another Docker host

```sh
docker save -o kroki-mermaid-ishikawa.tar kroki-mermaid:ishikawa-b9d489427
docker load -i kroki-mermaid-ishikawa.tar
```

Run `save` on the build host and `load` on the destination host, then use the same image tag in that
host's Mermaid service. No registry push is required.

## Verification performed

The live Kroki gateway rendered all 52 labels in the original Ishikawa diagram. Setting
`ishikawa.labelSpacing: 30` enlarged the SVG, and a standard flowchart returned a valid PNG.
The Compose override passed `docker compose config --quiet`. Only the Mermaid companion was
recreated.
