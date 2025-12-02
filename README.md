# 🧪 Jest + Supertest API Automation Framework

## 📖 Project Overview

This project implements a custom, scalable API testing framework using Jest and Supertest for testing Jira-like APIs.

## ⚡ Version

- Node.js: v22.14.0
- TypeScript: v5.9.3
- Jest: v30.2.0
- Supertest: v7.1.4

## 📂 Project Structure

```sh
project-root/
├── config/
│   ├── globalConfig.ts          # Base URL, credentials, issueTypeId
│   ├── .env.epic                # Epic environment variables 🔒
│   └── .env.bug                 # Bug environment variables 🔒
├── helpers/
│   ├── constants.ts             # Endpoints, status codes, reusable constants
│   ├── enums.ts                 # HTTP methods, environment enums
│   ├── apiRequest.ts            # Reusable HTTP client using Supertest
│   └── fakerHelper.ts           # Random data generator using Faker
├── __tests__/
│   ├── issues/
│   │   ├── createIssue.spec.ts
│   │   ├── getIssue.spec.ts
│   │   └── assignIssue.spec.ts
│   └── attachments/
│       ├── addAttachment.spec.ts
│       └── deleteAttachment.spec.ts
├── package.json
├── jest.config.ts
├── tsconfig.json
├── .gitignore
└── README.md

```

## 🚀 Getting Started

1. Clone Project:

```sh
git clone https://gitea.evizi.com/duong.van/DuongVan_Automation_With_Jira.git
cd DuongVan_Automation_With_Jira
```

2. Install Dependencies

```sh
npm install
npm install --save-dev jest supertest dotenv faker ajv ajv-formats

```

3. Run Tests:

```sh
npm test
```

- Run tests for a specific environment:

```sh
TEST_ENV=epic npm run test:dev
```

## 🛠 Technology Stack

- Node.js – runtime environment
- TypeScript – type-safe development
- Jest – test runner and assertion library
- Supertest – HTTP request client for testing APIs
- Faker – generate random test data
- Ajv / Yup – JSON schema validation

## 📌 Notes:

- The project uses two environment files: .env.epic and .env.bug
- These files contain sensitive information and are not included in Git 🔒
- To obtain the environment files, please contact: duong.van@evizi.com
- Ensure you create a local copy of the env files before running tests
