# C3 — Component Diagram: App Shell

```mermaid
graph TB
    subgraph AppShell ["App Shell — layout.js"]
        RootLayout["RootLayout\nApplies Geist fonts, global CSS,\nand the page grid wrapper"]
        NavigationBar["NavigationBar\nResponsive nav bar\nHamburger menu on mobile\nLinks: Home · Chemistry · Comments · About"]
    end

    subgraph Pages ["Pages (App Router)"]
        Home["Home  /\nHosts Chemistry widget\n+ Comments widget side-by-side"]
        ChemistryPage["Chemistry  /chemistry\nCompound search with\nname · element · year filters"]
        AboutPage["About  /about\n(Under Construction)"]
    end

    RootLayout --> NavigationBar
    RootLayout --> Pages

    style RootLayout fill:#4A90E2,color:white
    style NavigationBar fill:#3498DB,color:white
    style Home fill:#E8E8E8,color:black
    style ChemistryPage fill:#E8E8E8,color:black
    style AboutPage fill:#E8E8E8,color:black
```
