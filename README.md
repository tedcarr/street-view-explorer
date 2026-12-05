# Street View Explorer

Explore street-level imagery and locations through a browser map. This snapshot has no saved map credentials.

## Local setup

Use Node.js 22 or later.

```sh
npm ci
GOOGLE_MAPS_API_KEY=your-own-server-key npm run dev
```

Open http://127.0.0.1:5078. Enable the APIs you use in your own Google Maps project and restrict the key. Requests may incur Google Maps charges. The public source does not include Google imagery or a live maps key.
