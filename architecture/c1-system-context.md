# C1 — System Context

Who uses Terga and what external systems does it depend on?

```mermaid
graph TB
    User["👤 User\nBrowses the site via any\nmodern web browser"]
    Terga["🌐 Terga\nPersonal website with interactive\nchemistry visualizations and\na public comment board"]
    MongoDB[("MongoDB\nDocument database\nhosting the 'terga' database")]

    User -->|"HTTP — views pages,\nposts comments"| Terga
    Terga -->|"Reads and writes\ncomment documents"| MongoDB

    style User fill:#E8E8E8,color:black
    style Terga fill:#4A90E2,color:white
    style MongoDB fill:#7ED321,color:black
```
