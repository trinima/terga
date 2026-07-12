# C2 — Container Diagram

What deployable units make up Terga?

```mermaid
graph TB
    User["👤 User"]

    subgraph Terga ["Terga — Next.js Application (port 473)"]
        direction TB
        Browser["Browser Container\nReact client components\nThree.js 3D molecule rendering\nPubChem compound search\nTailwind-styled UI"]
        Server["Next.js Server Container\nApp Router — SSR pages\nServer Actions (use server)\nMongoDB driver"]
    end

    MongoDB[("MongoDB\n'terga' database\n'comments' collection")]
    PubChem[("PubChem\nPUG REST API")]

    User -->|"HTTPS requests"| Browser
    Browser <-->|"Server Components / Server Actions\n(Next.js RPC over HTTP)"| Server
    Server -->|"MongoDB driver\nconnect → query → close"| MongoDB
    Browser -->|"compound searches\nvia PUG REST"| PubChem

    style User fill:#E8E8E8,color:black
    style Browser fill:#3498DB,color:white
    style Server fill:#9B59B6,color:white
    style MongoDB fill:#7ED321,color:black
    style PubChem fill:#F39C12,color:white
```
