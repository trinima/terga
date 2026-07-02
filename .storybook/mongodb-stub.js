// Minimal stub so mongodb never tries to load Node.js built-ins in the browser bundle.
export class MongoClient {
  constructor() {}
  connect() { return Promise.resolve(this); }
  db() { return { collection: () => ({}) }; }
  close() { return Promise.resolve(); }
}
