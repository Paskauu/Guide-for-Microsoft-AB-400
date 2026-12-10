# ADR 0001: Publish the public guide as a static site

## Status

Accepted

## Context

Learners need a public guide without access to the private edition or its study records. GitHub Pages cannot run its identity provider, study API or database.

## Decision

Reuse the curriculum, React workbench and assessment rules. Build a static app with Vite and keep hash-based lesson links. Store study records in this browser profile using IndexedDB: write transactions serialize across tabs, and long assessment histories can exceed Web Storage capacity. Do not include the private application's hosting configuration, source history, runtime data or editorial archives.

## Consequences

There is no account, server-side timer, cross-device synchronization or migration from the private edition. The browser can inspect the shipped practice bank, including answer keys. The workbench still delays mock feedback until the attempt finishes. GitHub Actions builds the static artifact from `main`; it does not deploy or modify the private edition.