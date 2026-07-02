# Hierarchy Audit Service

## Overview

The **Hierarchy Audit Service** is a standalone microservice responsible for recording every important change made to the organization's hierarchy.

Unlike the main Hierarchy Management System, this service **does not manage positions or organizational structures**. Its only responsibility is to maintain a complete history of hierarchy changes.

The service follows an **event-driven architecture** and communicates with the Hierarchy Service through **RabbitMQ**.

---

# Purpose

The Hierarchy Management System allows administrators to:

- Create positions
- Update positions
- Delete positions
- Move positions within the hierarchy

However, it does not preserve historical information about these changes.

The Audit Service solves this problem by keeping a permanent record of every hierarchy event.

For example:

```
CEO
 └── CTO
      └── Senior Developer
```

Later someone changes it to

```
CEO
 └── COO
      └── Senior Developer
```

The Audit Service stores:

- who performed the action
- when it happened
- previous parent
- new parent
- complete event payload

---

# Objectives

The service demonstrates the core principles of Microservice Architecture:

- Independent deployment
- Independent database
- Event-driven communication
- Loose coupling
- Single Responsibility Principle
- Database per Service
- Asynchronous messaging
- RabbitMQ integration
- Failure tolerance

---

# Architecture

```
                    Client
                      |
                      |
              Hierarchy API
                      |
              PostgreSQL Database
                      |
               Publish Event
                      |
                      v
              RabbitMQ Exchange
                      |
          --------------------------
          |                        |
          |                        |
     Audit Queue            Other Queues
          |
          |
          v
    Audit Service
          |
          |
     Audit Database
```

The Hierarchy Service never communicates directly with the Audit Service.

It only publishes events.

RabbitMQ delivers the messages whenever the Audit Service is available.

---

# Why Microservices?

Instead of adding auditing logic inside the Hierarchy Service, we isolate it into its own service.

Benefits include:

- Separation of concerns
- Independent deployment
- Independent scaling
- Independent database
- Better maintainability
- Easier testing
- Better fault isolation

If the Audit Service crashes, the Hierarchy System continues working normally.

---

# Service Responsibility

The Audit Service is responsible for:

- Receiving hierarchy events
- Validating received messages
- Recording audit logs
- Providing APIs to query audit history

The service is NOT responsible for:

- Creating positions
- Updating positions
- Deleting positions
- Returning hierarchy trees
- Authentication
- Authorization

---

# Single Responsibility Principle

Every microservice should own one business capability.

Hierarchy Service

Responsible for:

- Organization hierarchy

Audit Service

Responsible for:

- History of hierarchy changes

Keeping responsibilities separate makes the system easier to maintain.

---

# Event Driven Architecture

Instead of directly calling another service, the Hierarchy Service publishes events.

Traditional approach

```
Hierarchy Service

↓

Audit Service
```

Event-driven approach

```
Hierarchy Service

↓

RabbitMQ

↓

Audit Service
```

The publisher never waits for the consumer.

---

# RabbitMQ Communication

## Producer

Hierarchy Service

Publishes messages.

---

## Consumer

Audit Service

Consumes messages.

---

## Exchange

```
hierarchy.exchange
```

Type

```
topic
```

---

## Queue

```
audit.queue
```

---

## Routing Keys

```
position.created

position.updated

position.deleted

position.moved
```

---

# Event Flow

Example:

Administrator creates a new position.

```
Administrator

↓

Hierarchy API

↓

Save Position

↓

Publish Event

↓

RabbitMQ

↓

Audit Service

↓

Save Audit Log
```

No direct communication exists between the two services.

---

# Events

## Position Created

Routing Key

```
position.created
```

Example

```json
{
    "positionId":"1",
    "name":"Backend Developer",
    "parentId":"20",
    "createdAt":"2026-07-02T10:20:00Z"
}
```

---

## Position Updated

Routing Key

```
position.updated
```

Example

```json
{
    "positionId":"1",
    "oldName":"Developer",
    "newName":"Senior Developer"
}
```

---

## Position Deleted

Routing Key

```
position.deleted
```

Example

```json
{
    "positionId":"1"
}
```

---

## Position Moved

Routing Key

```
position.moved
```

Example

```json
{
    "positionId":"1",
    "oldParentId":"10",
    "newParentId":"25"
}
```

---

# Database

The Audit Service owns its own database.

No tables are shared with other services.

Example

## audit_logs

| Column | Type |
|---------|------|
| id | UUID |
| eventType | varchar |
| entityId | UUID |
| entityName | varchar |
| oldParentId | UUID |
| newParentId | UUID |
| payload | json |
| createdAt | timestamp |

---

# Why Separate Database?

Microservices should never directly access another service's database.

Benefits:

- Loose coupling
- Independent schema
- Independent migrations
- Independent deployment
- Better scalability

---

# REST API

The Audit Service only exposes READ endpoints.

## Get all audit logs

```
GET /audit
```

---

## Get audit history by position

```
GET /audit/:positionId
```

---

## Get audit logs by event type

```
GET /audit/event/:eventType
```

---

## Get audit logs within date range

```
GET /audit/history
```

Query Parameters

```
from

to
```

---

# Suggested Folder Structure

```
src/

    audit/

        controllers/

        services/

        repositories/

        entities/

        dto/

    rabbitmq/

        rabbitmq.module.ts

        rabbitmq.service.ts

        consumer.ts

    events/

        position-created.event.ts

        position-updated.event.ts

        position-deleted.event.ts

        position-moved.event.ts

    config/

    common/

    app.module.ts
```

---

# Processing Flow

```
Receive Message

↓

Validate

↓

Deserialize

↓

Save to Database

↓

ACK Message
```

If processing fails

```
Reject Message

↓

Retry

↓

Dead Letter Queue
```

---

# Message Acknowledgement

RabbitMQ removes a message only after the Audit Service successfully processes it.

```
Receive Message

↓

Save Database

↓

ACK
```

If ACK is not sent

RabbitMQ delivers the message again.

This prevents data loss.

---

# Dead Letter Queue (DLQ)

Messages that repeatedly fail should not be retried forever.

Instead

```
RabbitMQ

↓

Retry

↓

Retry

↓

Retry

↓

Dead Letter Queue
```

Developers can inspect these messages later.

---

# Future Extensions

The Audit Service can later support:

- User activity history
- Login history
- Security auditing
- Export to PDF
- Export to Excel
- Event replay
- Dashboard analytics
- Search audit history
- Event filtering

No changes are required in the Hierarchy Service.

---

# Development Principles

The service follows these principles.

## Single Responsibility Principle

One service.

One business capability.

---

## Separation of Concerns

Controllers

↓

Services

↓

Repositories

↓

Database

Each layer has one responsibility.

---

## Database Per Service

Every service owns its own database.

No shared tables.

No direct SQL between services.

---

## Event Driven Design

Services communicate using events instead of direct method calls.

---

## Loose Coupling

Hierarchy Service knows nothing about Audit Service.

Audit Service knows nothing about Hierarchy implementation.

RabbitMQ connects them.

---

## Fault Tolerance

If the Audit Service becomes unavailable:

- Hierarchy Service continues working.
- RabbitMQ stores messages.
- Audit Service processes them after recovery.

---

# Technologies

- NestJS
- PostgreSQL
- RabbitMQ
- TypeORM
- Docker (optional)
- Swagger
- Jest

---

# Project Setup

## Clone the repository

```
git clone <repository-url>
```

---

## Install dependencies

```
npm install
```

---

## Create PostgreSQL database

```
hierarchy_audit
```

---

## Configure environment

Example `.env`

```
PORT=3001

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_DATABASE=hierarchy_audit

RABBITMQ_HOST=localhost
RABBITMQ_PORT=5672
RABBITMQ_USERNAME=guest
RABBITMQ_PASSWORD=guest

EXCHANGE_NAME=hierarchy.exchange
QUEUE_NAME=audit.queue
```

---

## Start RabbitMQ

Using Docker

```
docker run -d \
--hostname rabbitmq \
--name rabbitmq \
-p 5672:5672 \
-p 15672:15672 \
rabbitmq:3-management
```

Management Console

```
http://localhost:15672
```

Username

```
guest
```

Password

```
guest
```

---

## Run migrations

```
npm run migration:run
```

---

## Start application

```
npm run start:dev
```

---

Swagger

```
http://localhost:3001/api
```

---

# Learning Outcomes

After completing this project, you should understand:

- Microservice architecture
- Event-driven systems
- RabbitMQ exchanges
- Queues
- Routing keys
- Producers
- Consumers
- Message acknowledgements
- Dead Letter Queues
- Independent databases
- Service boundaries
- Loose coupling
- Asynchronous communication
- NestJS microservices
- Basic distributed system design