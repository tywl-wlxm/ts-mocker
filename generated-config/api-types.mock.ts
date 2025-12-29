import { http, HttpResponse } from "msw";


export const UserHandler = http.get('/api/data', () => {
  return HttpResponse.json({
  "id": 999,
  "name": "config-default-string",
  "email": "user-752@example.com",
  "role": "admin",
  "tags": [
    "config-default-string"
  ],
  "createdAt": "config-default-string"
});
});


export const PostHandler = http.get('/api/data', () => {
  return HttpResponse.json({
  "id": "config-default-string",
  "title": "config-default-string",
  "content": "config-default-string",
  "authorId": 999
});
});

export const handlers = [
  UserHandler,
  PostHandler
];
