import { http, HttpResponse } from "msw";


export const UserHandler = http.get('/api/user', () => {
  return HttpResponse.json({
  "id": 0,
  "name": "sample-string",
  "email": "sample-string",
  "isActive": false,
  "role": "admin",
  "tags": [
    "sample-string"
  ],
  "createdAt": "sample-string"
});
});


export const PostHandler = http.get('/api/user', () => {
  return HttpResponse.json({
  "id": "sample-string",
  "title": "sample-string",
  "content": "sample-string",
  "authorId": 0
});
});

export const handlers = [
  UserHandler,
  PostHandler
];
