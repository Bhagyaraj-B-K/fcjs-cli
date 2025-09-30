import fs from 'fs-extra';
import path from 'path';
import colors from 'colors';
import { capitalizeFirstLetter } from '../utils/string.utils';

export async function createModule(
  moduleName: string,
  options: { ws?: boolean },
): Promise<void> {
  try {
    console.log(colors.blue('Creating FCJs module...'));
    console.log(`Module name: ${colors.green(moduleName)}`);

    // Check if we're in a FCJs project (look for src/modules directory)
    const modulesPath = path.join(process.cwd(), 'src', 'modules');
    if (!(await fs.pathExists(modulesPath))) {
      console.error(
        colors.red(
          'Error: Not in a FCJs project! Run this command from the root of your FCJs project.',
        ),
      );
      console.error(colors.yellow('Make sure src/modules directory exists.'));
      process.exit(1);
    }

    // Create module directory
    const moduleDir = path.join(modulesPath, moduleName);

    // Check if module already exists
    if (await fs.pathExists(moduleDir)) {
      console.error(
        colors.red(`Error: Module '${moduleName}' already exists!`),
      );
      process.exit(1);
    }

    console.log(colors.yellow('Creating module structure...'));

    // Create module directory and subdirectories
    await fs.ensureDir(moduleDir);
    await fs.ensureDir(path.join(moduleDir, 'data-transfer-objects'));
    await fs.ensureDir(path.join(moduleDir, 'services'));

    // Create controller file
    const isWebSocket = options.ws;
    const controllerFileName = isWebSocket
      ? `${moduleName}.ws-controller.ts`
      : `${moduleName}.controller.ts`;

    const controllerContent = isWebSocket
      ? generateWebSocketController(moduleName)
      : generateHttpController(moduleName);

    const dtoContent = generateDtoFile(moduleName);
    const serviceContent = generateServiceFile(moduleName);

    // Write files
    await fs.writeFile(
      path.join(moduleDir, controllerFileName),
      controllerContent,
    );
    await fs.writeFile(
      path.join(moduleDir, 'data-transfer-objects', `${moduleName}.dto.ts`),
      dtoContent,
    );
    await fs.writeFile(
      path.join(moduleDir, 'services', `${moduleName}.service.ts`),
      serviceContent,
    );

    console.log(
      colors.green(
        `Successfully created ${isWebSocket ? 'WebSocket ' : ''}module '${moduleName}'!`,
      ),
    );
    console.log(colors.bold('\nGenerated files:'));
    console.log(
      `  ${colors.cyan(isWebSocket ? 'WS Controller:' : 'Controller:')} src/modules/${moduleName}/${controllerFileName}`,
    );
    console.log(
      `  ${colors.cyan('DTOs:')} src/modules/${moduleName}/data-transfer-objects/${moduleName}.dto.ts`,
    );
    console.log(
      `  ${colors.cyan('Service:')} src/modules/${moduleName}/services/${moduleName}.service.ts`,
    );
    console.log(colors.yellow('\nDont forget to:'));
    if (isWebSocket) {
      console.log('  1. Set up WebSocket server and register this controller');
      console.log('  2. Implement the service methods');
      console.log('  3. Define your DTOs with actual properties');
    } else {
      console.log('  1. Add routes for your controller in src/routes/index.ts');
      console.log('  2. Implement the service methods');
      console.log('  3. Define your DTOs with actual properties');
    }
  } catch (error) {
    console.error(colors.red('Error creating module:'), error);
    process.exit(1);
  }
}

function generateWebSocketController(moduleName: string): string {
  const className = capitalizeFirstLetter(moduleName);

  return `import { WsMessage, WsRoute } from '@fcjs/core';
import { ${className}Service } from './services/${moduleName}.service.js';

@WsRoute('/${moduleName}')
export default class ${className}WsController {
  private ${moduleName}Service = new ${className}Service();

  @WsMessage('getAll')
  async handleGetAll(_data: unknown) {
    try {
      const ${moduleName}s = await this.${moduleName}Service.getAll();
      return {
        event: 'getAll',
        data: ${moduleName}s
      };
    } catch (_) {
      return {
        event: 'error',
        data: { message: 'Failed to fetch ${moduleName}s' }
      };
    }
  }

  @WsMessage('getById')
  async handleGetById(data: { id: string }) {
    try {
      if (!data?.id) {
        return {
          event: 'error',
          data: { message: 'ID is required' }
        };
      }
      
      const ${moduleName} = await this.${moduleName}Service.getById(data.id);
      if (!${moduleName}) {
        return {
          event: 'error',
          data: { message: '${className} not found' }
        };
      }
      
      return {
        event: 'getById',
        data: ${moduleName}
      };
    } catch (_) {
      return {
        event: 'error',
        data: { message: 'Failed to fetch ${moduleName}' }
      };
    }
  }

  @WsMessage('create')
  async handleCreate(data: unknown) {
    try {
      if (!data) {
        return {
          event: 'error',
          data: { message: '${className} data is required' }
        };
      }
      
      const new${className} = await this.${moduleName}Service.create(data);
      return {
        event: 'create',
        data: new${className}
      };
    } catch (_) {
      return {
        event: 'error',
        data: { message: 'Failed to create ${moduleName}' }
      };
    }
  }

  @WsMessage('update')
  async handleUpdate(data: { id: string; [key: string]: unknown }) {
    try {
      if (!data?.id) {
        return {
          event: 'error',
          data: { message: 'ID is required for update' }
        };
      }
      
      const { id, ...updateData } = data;
      const updated${className} = await this.${moduleName}Service.update(id, updateData);
      
      if (!updated${className}) {
        return {
          event: 'error',
          data: { message: '${className} not found' }
        };
      }
      
      return {
        event: 'update',
        data: updated${className}
      };
    } catch (_) {
      return {
        event: 'error',
        data: { message: 'Failed to update ${moduleName}' }
      };
    }
  }

  @WsMessage('delete')
  async handleDelete(data: { id: string }) {
    try {
      if (!data?.id) {
        return {
          event: 'error',
          data: { message: 'ID is required for delete' }
        };
      }
      
      const deleted = await this.${moduleName}Service.delete(data.id);
      if (!deleted) {
        return {
          event: 'error',
          data: { message: '${className} not found' }
        };
      }
      
      return {
        event: 'delete',
        data: { message: '${className} deleted successfully' }
      };
    } catch (_) {
      return {
        event: 'error',
        data: { message: 'Failed to delete ${moduleName}' }
      };
    }
  }
}
`;
}

function generateHttpController(moduleName: string): string {
  const className = capitalizeFirstLetter(moduleName);

  return `import { Request } from 'express';
import {
  BodyDto,
  Get,
  Post,
  Put,
  Delete,
  QueryDto,
  ResponseDto,
  Route,
} from '@fcjs/core';
import { ${className}Service } from './services/${moduleName}.service.js';
import {
  create${className}Dto,
  update${className}Dto,
  get${className}Dto,
  getAll${className}sQueryDto,
  getAll${className}sResponseDto,
} from './data-transfer-objects/${moduleName}.dto.js';

@Route('/${moduleName}')
export default class ${className}Controller {
  private ${moduleName}Service = new ${className}Service();

  @Get('/getAll')
  @ResponseDto(getAll${className}sResponseDto)
  @QueryDto(getAll${className}sQueryDto)
  public async getAll${className}s(req: Request) {
    const { limit, offset } = getAll${className}sQueryDto.parse(req.query);
    return this.${moduleName}Service.getAll(limit, offset);
  }

  @Get('/:id')
  @ResponseDto(get${className}Dto)
  public async get${className}ById(req: Request) {
    const ${moduleName} = await this.${moduleName}Service.getById(req.params.id);
    return ${moduleName};
  }

  @Post('/')
  @ResponseDto(get${className}Dto)
  @BodyDto(create${className}Dto)
  public async create${className}(req: Request) {
    const ${moduleName} = await this.${moduleName}Service.create(req.body);
    return ${moduleName};
  }

  @Put('/:id')
  @ResponseDto(get${className}Dto)
  @BodyDto(update${className}Dto)
  public async update${className}(req: Request) {
    const updated${className} = await this.${moduleName}Service.update(req.params.id, req.body);
    return updated${className};
  }

  @Delete('/:id')
  public async delete${className}(req: Request) {
    await this.${moduleName}Service.delete(req.params.id);
  }
}
`;
}

function generateDtoFile(moduleName: string): string {
  const className = capitalizeFirstLetter(moduleName);

  return `import 'zod-openapi/extend';
import { z } from 'zod';

export const get${className}Dto = z
  .object({
    id: z.string(),
    // Add your ${moduleName} properties here
    // Example:
    // name: z.string(),
    // email: z.string().email(),
  })
  .openapi({
    description: '${className} Data',
    example: {
      id: '1',
      // Add example values here
      // name: 'Example Name',
      // email: 'example@email.com',
    },
  });

export const getAll${className}sResponseDto = z.array(get${className}Dto).openapi({
  description: 'List of ${moduleName}s',
});

export const getAll${className}sQueryDto = z.object({
  limit: z.string().default('10').transform(Number),
  offset: z.string().default('0').transform(Number),
});

export const create${className}Dto = z
  .object({
    // Add your create ${moduleName} properties here
    // Example:
    // name: z.string().min(1),
    // email: z.string().email(),
  })
  .openapi({
    description: 'Create ${moduleName} body',
    example: {
      // Add example values here
      // name: 'example_${moduleName}',
      // email: '${moduleName}@example.com',
    },
  });

export const update${className}Dto = z
  .object({
    // Add your update ${moduleName} properties here (usually optional)
    // Example:
    // name: z.string().min(1).optional(),
    // email: z.string().email().optional(),
  })
  .openapi({
    description: 'Update ${moduleName} body',
    example: {
      // Add example values here
      // name: 'updated_${moduleName}',
      // email: 'updated${moduleName}@example.com',
    },
  });
`;
}

function generateServiceFile(moduleName: string): string {
  const className = capitalizeFirstLetter(moduleName);

  return `import { NotFoundError } from '@fcjs/core';
import {
  create${className}Dto,
  update${className}Dto,
  get${className}Dto,
} from '../data-transfer-objects/${moduleName}.dto.js';
import { z } from 'zod';

type ${className} = z.infer<typeof get${className}Dto>;

export class ${className}Service {
  private ${moduleName}s: ${className}[] = [];
  private idCounter = 1;

  constructor() {
    // TODO: Add seed data or database initialization here
    // Example:
    // this.${moduleName}s.push({
    //   id: this.idCounter++,
    //   name: 'Sample ${className}',
    // });
  }

  public async getAll(limit?: number, offset?: number): Promise<${className}[]> {
    // TODO: Implement your get all ${moduleName}s logic here
    // Example: return await this.${moduleName}Repository.findAll({ limit, offset });
    
    // If no pagination params provided, return all items
    if (!limit && !offset) {
      return this.${moduleName}s;
    }
    
    // Apply pagination
    const startIndex = offset || 0;
    const endIndex = limit ? startIndex + limit : this.${moduleName}s.length;
    
    return this.${moduleName}s.slice(startIndex, endIndex);
  }

  public async getById(id: string): Promise<${className}> {
    // TODO: Implement your get ${moduleName} by id logic here
    // Example: return await this.${moduleName}Repository.findById(id);
    const ${moduleName} = this.${moduleName}s.find((item) => item.id === id);
    if (!${moduleName}) throw new NotFoundError('${className} not found');
    return ${moduleName};
  }

  public async create(${moduleName}Data: z.infer<typeof create${className}Dto>): Promise<${className}> {
    // TODO: Implement your create ${moduleName} logic here
    // Example: return await this.${moduleName}Repository.create(${moduleName}Data);
    const newId = (this.idCounter++).toString();
    const new${className}: ${className} = {
      ...${moduleName}Data,
      id: newId,
    } as ${className};
    this.${moduleName}s.push(new${className});
    return new${className};
  }

  public async update(id: string, ${moduleName}Data: z.infer<typeof update${className}Dto>): Promise<${className}> {
    // TODO: Implement your update ${moduleName} logic here
    // Example: return await this.${moduleName}Repository.update(id, ${moduleName}Data);
    const ${moduleName}Index = this.${moduleName}s.findIndex((item) => item.id === id);
    if (${moduleName}Index === -1) throw new NotFoundError('${className} not found');
    
    const updated${className} = { ...this.${moduleName}s[${moduleName}Index], ...${moduleName}Data };
    this.${moduleName}s[${moduleName}Index] = updated${className};
    return updated${className};
  }

  public async delete(id: string): Promise<boolean> {
    // TODO: Implement your delete ${moduleName} logic here
    // Example: return await this.${moduleName}Repository.delete(id);
    const ${moduleName}Index = this.${moduleName}s.findIndex((item) => item.id === id);
    if (${moduleName}Index === -1) throw new NotFoundError('${className} not found');
    
    this.${moduleName}s.splice(${moduleName}Index, 1);
    return true;
  }
}
`;
}
