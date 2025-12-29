import { http, HttpResponse } from "msw";


export const CompanyHandler = http.post('/api/v1/profile', () => {
  return HttpResponse.json({
  "name": "config-default-string",
  "address": {
    "street": "config-default-string",
    "city": "config-default-string",
    "zipCode": 999
  }
});
});


export const UserProfileHandler = http.post('/api/v1/profile', () => {
  return HttpResponse.json({
  "id": 999,
  "username": "config-default-string",
  "status": "active",
  "company": {
    "name": "config-default-string",
    "address": {
      "street": "config-default-string",
      "city": "config-default-string",
      "zipCode": 999
    }
  },
  "friends": [
    {
      "id": 999,
      "name": "config-default-string"
    }
  ]
});
});

export const handlers = [
  CompanyHandler,
  UserProfileHandler
];
