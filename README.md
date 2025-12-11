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
├── tests/
│   ├── common/
│   │   ├── commonHelper.ts       # Shared helper function
│   │   ├── requestHelper.ts      # Wrapper reusable cho request
│   │   ├── constants.ts          # Endpoint, status code, reusable constants
│   │   └── enums.ts              # HTTP methods, environment enums
│   │
│   ├── config/
│   │   └── loadEnv.ts            # Load .env.bug hoặc .env.epic dựa trên TEST_ENV
│   │
│   ├── data/
│   │   ├── issue/
│   │   │   ├── payload.ts        # Payload generator
│   │   │   └── schema.ts         # JSON schema validation
│   │   └── attachment/
│   │       └── schema.ts         # JSON schema validation
│   │
│   ├── request/
│   │   └── apiRequest.ts         # Supertest wrapper
│   │
│   ├── types/
│   │   ├── types.ts              # TypeScript type definitions
│   │   └── streamThrottles.d.ts  # Types for stream throttling
│   │
│   ├── specs/
│   │   ├── issues/
│   │   │   ├── postCreateIssue.spec.ts
│   │   │   ├── getRetrieveIssue.spec.ts
│   │   │   └── putAssignIssue.spec.ts
│   │   └── attachments/
│   │       ├── postAddAttachment.spec.ts
│   │       └── deleteAttachment.spec.ts
│   │
│   └── reports/
│       └── .gitkeep              # Keep folders empty in Git
│
├── jest.config.ts                # Jest + ts-jest config + HTML reporter
├── .env.bug                      # Environment variables cho bug
├── .env.epic                     # Environment variables cho epic
├── package.json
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
```

3. Set up environment variables:

- The project already contains .env.bug and .env.epic files. You just need to replace the content with your Jira credentials:

```sh
# Replace with your real Jira email
USER_EMAIL=your-email
# Replace with your real Jira API token
TOKEN=your-token
```

4. Run Tests:

- Run all tests(epic default):

```sh
npm run test
```

- Run tests for a specific environment:

```sh
npm run test:epic
npm run test:bug
```

- Run a specific file/spec:

```sh
npm run test postCreateIssue
npm run test getRetrieveIssue
npm run test putAssignIssue
npm run test postAddAttachment
npm run test deleteDeleteAttachment
```

5. View test reports

```sh
start tests/reports/report.html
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
