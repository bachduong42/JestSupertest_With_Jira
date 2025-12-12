# 🧪 Jest + Supertest API Automation Framework

## 📖 Project Overview

This project implements a custom, scalable API testing framework using Jest and Supertest for testing Jira-like APIs.

## ⚡ Version

- Node.js: v22.14.0
- TypeScript: v5.9.3
- Jest: v30.2.0
- Supertest: v7.1.4

## 📌 API endpoints:

| HTTP Method | Endpoint                                     | Purpose                 | Test File                        |
| ----------- | -------------------------------------------- | ----------------------- | -------------------------------- |
| POST        | /rest/api/3/issue                            | Create a new Jira issue | `postCreateIssue.spec.ts`        |
| GET         | /rest/api/3/issue/{issueIdOrKey}             | Retrieve issue details  | `getRetrieveIssue.spec.ts`       |
| PUT         | /rest/api/3/issue/{issueIdOrKey}/assignee    | Assign issue to a user  | `putAssignIssue.spec.ts`         |
| POST        | /rest/api/3/issue/{issueIdOrKey}/attachments | Add attachment to issue | `postAddAttachment.spec.ts`      |
| DELETE      | /rest/api/3/attachment/{id}                  | Delete attachment       | `deleteDeleteAttachment.spec.ts` |

## 📂 Project Structure

```sh
project-root/
├── tests/
│   ├── common/             # Shared helpers, constants, enums
│   │   ├── commonHelper.ts
│   │   ├── requestHelper.ts
│   │   ├── logger.ts
│   │   ├── constants.ts
│   │   └── enums.ts
│   │
│   ├── config/
│   │   └── loadEnv.ts      # Load environment variables
│   │
│   ├── data/
│   │   ├── issue/
│   │   │   ├── payload.ts
│   │   │   └── schema.ts
│   │   └── attachment/
│   │       └── schema.ts
│   │
│   ├── request/
│   │   └── apiRequest.ts   # API request wrapper
│   │
│   ├── types/
│   │   ├── types.ts        # TypeScript types
│   │   └── streamThrottles.d.ts
│   │
│   ├── specs/              # Test cases
│       ├── issues/
│       │   ├── postCreateIssue.spec.ts
│       │   ├── getRetrieveIssue.spec.ts
│       │   └── putAssignIssue.spec.ts
│       └── attachments/
│           ├── postAddAttachment.spec.ts
│           └── deleteAttachment.spec.ts
├── jest.config.ts          # Jest + ts-jest config + HTML reporter
├── .env.bug                # Environment variables for bug tests
├── .env.epic               # Environment variables for epic tests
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
start reports/report.html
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
