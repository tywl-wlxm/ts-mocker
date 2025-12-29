import { http, HttpResponse } from "msw";


export const CompanyHandler = http.get('/api/profile', () => {
  return HttpResponse.json({
  "name": "sample-string",
  "address": {
    "street": "sample-string",
    "city": "sample-string",
    "zipCode": 0
  }
});
});


export const UserProfileHandler = http.get('/api/profile', () => {
  return HttpResponse.json({
  "id": 0,
  "username": "sample-string",
  "status": "active",
  "company": {
    "name": "sample-string",
    "address": {
      "street": "sample-string",
      "city": "sample-string",
      "zipCode": 0
    }
  },
  "friends": [
    {
      "id": 0,
      "name": "sample-string"
    }
  ]
});
});

export const handlers = [
  CompanyHandler,
  UserProfileHandler
];
