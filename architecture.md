```mermaid
flowchart TB
    A["System Users<br/>Visitor · Buyer · Seller · Administrator"]
    B["Frontend Layer<br/>Next.js · React · JavaScript · Tailwind CSS"]

    subgraph C["Backend Layer — NestJS / TypeScript"]
        direction TB
        C1["Authentication"] ~~~ C2["Products & Farms"]
        C3["Order Management"] ~~~ C4["Live Auctions"]
        C5["Payments"] ~~~ C6["Administration"]
        C1 ~~~ C3
        C3 ~~~ C5
        C2 ~~~ C4
        C4 ~~~ C6
    end

    D[("PostgreSQL<br/>Data Storage")]
    E[("Redis & BullMQ<br/>Cache & Background Jobs")]

    A <--> B
    B <-->|REST API / Socket.IO| C
    C <--> D
    C <--> E

    style A fill:#EDF5E9,stroke:#388E3C,color:#1B4332
    style B fill:#E9F1FC,stroke:#1976D2,color:#0D47A1
    style C fill:#F0EBFA,stroke:#7B1FA2,color:#4A148C
    style D fill:#FFF3DF,stroke:#EF6C00,color:#7C2D12
    style E fill:#FCEBEC,stroke:#C62828,color:#7F1D1D

    classDef module fill:#FFFFFF,stroke:#B39DDB,color:#333333
    class C1,C2,C3,C4,C5,C6 module
```
