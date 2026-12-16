ARG KROKI_MERMAID_BASE=yuzutech/kroki-mermaid@sha256:2fd07c6ef9ef99e59c288f125fdb411188569237544f7db8d69935a2d7efa08d
FROM ${KROKI_MERMAID_BASE}

ARG MERMAID_REVISION
LABEL org.opencontainers.image.revision="${MERMAID_REVISION}"
LABEL org.opencontainers.image.description="Kroki Mermaid companion with custom Mermaid eliminated Ishikawa items"

USER root
RUN rm -f /usr/local/kroki/assets/mermaid/mermaid.esm.min.mjs \
    && rm -rf /usr/local/kroki/assets/mermaid/chunks/mermaid.esm.min

COPY --chown=kroki:kroki mermaid.esm.min.mjs /usr/local/kroki/assets/mermaid/mermaid.esm.min.mjs
COPY --chown=kroki:kroki chunks/mermaid.esm.min/ /usr/local/kroki/assets/mermaid/chunks/mermaid.esm.min/

USER kroki
