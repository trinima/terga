# C4 — Code Diagram: Comment Submission Data Flow

```mermaid
sequenceDiagram
    participant U  as User
    participant CF as Create (client)
    participant CP as CommentProvider
    participant CC as create command
    participant GC as getAll command
    participant DC as DataContext
    participant DB as MongoDB

    U->>CF: Submit form (author, content)
    CF->>CP: context.create(comment)
    CP->>CP: setIsLoading(true)
    CP->>CC: create(comment)
    CC->>CC: validate + stamp createdTimestamp
    CC->>DC: dataContext.createComment(comment)
    DC->>DB: insertOne(comment)
    DB-->>DC: acknowledged
    DC-->>CC: void
    CC-->>CP: { success: true }
    CP->>GC: getAll()
    GC->>DC: dataContext.getAllComments()
    DC->>DB: find({}).sort({ createdTimestamp: -1 })
    DB-->>DC: raw documents
    DC-->>GC: raw documents
    GC-->>CP: mapped Comment[]
    CP->>CP: setComments(data) · setIsLoading(false)
    CP-->>CF: context updated — list re-renders
```
