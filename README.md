# FCJs CLI

<p align="center">
  <img src="https://raw.githubusercontent.com/Bhagyaraj-B-K/fcjs-core/HEAD/FCJs-logo.png" alt="FCJs Logo" width="100%" />
</p>

### Official command-line interface for the First-class Js (FCJs) framework. Quickly scaffold projects and modules with best practices built-in.

## Installation

```bash
npm install -g @fcjs/cli
```

## Quick Start

```bash
# Create a new FCJs project
fcjs project my-app

# Navigate to project
cd my-app

# Generate an HTTP module
fcjs module user

# Generate a WebSocket module
fcjs module chat --ws

# Generate middleware
fcjs middleware auth
```

## Commands

### `fcjs project <project-name>`

Creates a new FCJs project with:

- TypeScript configuration
- ESLint and Prettier setup
- Basic project structure
- Sample routes and middleware
- Package.json with FCJs dependencies

### `fcjs module <module-name> [--ws]`

Generates a complete module with:

- Controller (HTTP or WebSocket)
- DTOs with Zod validation
- Service layer with CRUD operations
- Proper error handling
- TypeScript types

**Options:**

- `--ws` - Generate WebSocket controller instead of HTTP

### `fcjs middleware <middleware-name>`

Creates middleware with:

- FCJs middleware pattern
- Authorization header handling
- Token validation template
- Error handling with FCJs exceptions

## Examples

### HTTP Module

```bash
fcjs module product
```

Generates:

- `src/modules/product/product.controller.ts`
- `src/modules/product/data-transfer-objects/product.dto.ts`
- `src/modules/product/services/product.service.ts`

### WebSocket Module

```bash
fcjs module chat --ws
```

Generates WebSocket handlers for real-time communication.

### Custom Middleware

```bash
fcjs middleware jwt
```

Generates authentication middleware with JWT validation template.

## Project Structure

```
my-fcjs-project/
├── src/
│   ├── modules/
│   │   └── user/
│   │       ├── user.controller.ts
│   │       ├── data-transfer-objects/
│   │       │   └── user.dto.ts
│   │       └── services/
│   │           └── user.service.ts
│   ├── middlewares/
│   │   └── auth.middleware.ts
│   ├── routes/
│   │   └── index.ts
│   ├── index.ts
│   └── server.ts
├── package.json
└── tsconfig.json
```

## Framework Features

Generated code includes:

- **Decorators**: `@Route`, `@Get`, `@Post`, `@WsRoute`, `@WsMessage`
- **Validation**: Zod schemas with OpenAPI integration
- **Error Handling**: FCJs exception system
- **Type Safety**: Full TypeScript support
- **API Documentation**: Auto-generated OpenAPI specs

## Contributing

Issues and pull requests welcome! See the [GitHub repository](https://github.com/Bhagyaraj-B-K/fcjs-cli).

## License

MIT - see LICENSE file for details.
