import fs from 'fs-extra';
import path from 'path';
import colors from 'colors';
import { capitalizeFirstLetter } from '../utils/string.utils';

export async function createMiddleware(middlewareName: string): Promise<void> {
  try {
    console.log(colors.blue('Creating FCJs middleware...'));
    console.log(`Middleware name: ${colors.green(middlewareName)}`);

    // Check if we're in a FCJs project (look for src directory)
    const srcPath = path.join(process.cwd(), 'src');
    if (!(await fs.pathExists(srcPath))) {
      console.error(
        colors.red(
          'Error: Not in a FCJs project! Run this command from the root of your FCJs project.',
        ),
      );
      console.error(colors.yellow('Make sure src directory exists.'));
      process.exit(1);
    }

    // Create middlewares directory if it doesn't exist
    const middlewaresPath = path.join(srcPath, 'middlewares');
    await fs.ensureDir(middlewaresPath);

    // Create middleware file
    const middlewareFileName = `${middlewareName}.middleware.ts`;
    const middlewareFilePath = path.join(middlewaresPath, middlewareFileName);

    // Check if middleware already exists
    if (await fs.pathExists(middlewareFilePath)) {
      console.error(
        colors.red(`Error: Middleware '${middlewareName}' already exists!`),
      );
      process.exit(1);
    }

    console.log(colors.yellow('Creating middleware...'));

    const middlewareContent = generateMiddlewareFile(middlewareName);

    // Write file
    await fs.writeFile(middlewareFilePath, middlewareContent);

    console.log(
      colors.green(`Successfully created middleware '${middlewareName}'!`),
    );
    console.log(colors.bold('\nGenerated file:'));
    console.log(
      `  ${colors.cyan('Middleware:')} src/middlewares/${middlewareFileName}`,
    );
    console.log(colors.yellow('\nDont forget to:'));
    console.log('  1. Implement your middleware logic in the handler method');
    console.log(
      '  2. Update headerKey if needed (currently set to "Authorization")',
    );
    console.log('  3. Add description for API documentation (optional)');
    console.log(
      '  4. Use the middleware in your controllers with @Middleware decorator',
    );
  } catch (error) {
    console.error(colors.red('Error creating middleware:'), error);
    process.exit(1);
  }
}

function generateMiddlewareFile(middlewareName: string): string {
  const className = capitalizeFirstLetter(middlewareName);

  return `import { UnauthorizedError } from '@fcjs/core';
import { Request, Response, NextFunction } from 'express';

export class ${className}Middleware {
  public headerKey = 'Authorization';

  public description = 'Bearer <token>';

  public handler = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers['authorization'];

    // Check format: "Bearer <token>"
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Missing or invalid Authorization header');
    }

    const token = authHeader.split(' ')[1];

    // TODO: Implement your token validation logic here
    // Example: JWT verification, database lookup, etc.
    if (!this.isValidToken(token)) {
      throw new UnauthorizedError('Invalid token');
    }

    // TODO: Add user context to request if needed
    // (req as any).user = await this.getUserFromToken(token);

    next();
  };

  private isValidToken(token: string): boolean {
    // TODO: Replace with actual token validation
    // Example implementations:
    // - JWT verification: jwt.verify(token, process.env.JWT_SECRET)
    // - Database lookup: await this.userService.validateToken(token)
    // - External service: await this.authService.verifyToken(token)
    
    // Dummy implementation for now
    return token === 'valid-token';
  }

  // TODO: Implement if you need user context
  // private async getUserFromToken(token: string): Promise<any> {
  //   // Extract user information from token
  //   // return await this.userService.findByToken(token);
  // }
}
`;
}
