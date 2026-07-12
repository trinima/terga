# C3 — Component Diagram: Comments Feature

```mermaid
graph TB
    subgraph CommentsFeature ["Comments Feature (src/app/comments/)"]
        Widget["Widget\nHome-page tile entry point\nWraps everything in CommentProvider"]

        subgraph ClientLayer ["Client Layer (use client)"]
            CommentProvider["CommentProvider\nReact Context provider\nHolds: comments · isLoading\nExposes: create() · refresh()"]
            CreateForm["Create\nAuthor + content form\nCalls context.create() on submit"]
            ListAll["ListAll\nRenders comment list items\nShows LoadingOverlay while fetching"]
        end

        subgraph ServerLayer ["Server Actions (use server)"]
            CreateCmd["create command\nValidates content field\nStamps createdTimestamp\nDelegates to DataContext"]
            GetAllCmd["getAll command\nFetches all comments\nMaps _id → id string\nReturns plain objects"]
        end

        DataContext["DataContext\nMongoDB connection manager\nSafe open/query/close wrapper\nExposes: createComment · getAllComments"]
    end

    MongoDB[("MongoDB\ncomments collection")]

    Widget --> CommentProvider
    CommentProvider --> CreateForm
    CommentProvider --> ListAll
    CommentProvider -->|"on mount + after create"| GetAllCmd
    CreateForm -->|"on submit"| CreateCmd
    CreateCmd --> DataContext
    GetAllCmd --> DataContext
    DataContext --> MongoDB

    style Widget fill:#4A90E2,color:white
    style CommentProvider fill:#3498DB,color:white
    style CreateForm fill:#3498DB,color:white
    style ListAll fill:#3498DB,color:white
    style CreateCmd fill:#9B59B6,color:white
    style GetAllCmd fill:#9B59B6,color:white
    style DataContext fill:#F39C12,color:white
    style MongoDB fill:#7ED321,color:black
```
