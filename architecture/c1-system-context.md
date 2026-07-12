# C1 — System Context

Who uses Terga and what external systems does it depend on?

```mermaid
graph TB
    User["👤 User\nBrowses the site via any\nmodern web browser"]
    Terga["🌐 Terga\nPersonal website with chemistry\ncompound search, molecule\nvisualizations, and a comment board"]
    MongoDB[("MongoDB\nDocument database\nhosting the 'terga' database")]
    PubChem[("PubChem\nNIH compound database\nPUG REST API")]

    User -->|"HTTP — views pages,\nposts comments"| Terga
    Terga -->|"Reads and writes\ncomment documents"| MongoDB
    Terga -->|"Searches compounds\nvia PUG REST"| PubChem

    style User fill:#E8E8E8,color:black
    style Terga fill:#4A90E2,color:white
    style MongoDB fill:#7ED321,color:black
    style PubChem fill:#F39C12,color:white
```
