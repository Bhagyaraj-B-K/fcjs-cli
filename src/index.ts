#!/usr/bin/env node

import { program } from 'commander';
import { createProject } from './commands/project.command';
import { createModule } from './commands/module.command';
import { createMiddleware } from './commands/middleware.command';
import { fcjsAsciiArt } from './utils/string.utils';

program.name('fcjs').description('CLI for the FCJs framework').version('1.0.0');

program
  .command('project <project-name>')
  .description('Create a new FCJs project')
  .action(createProject);

program
  .command('module <module-name>')
  .description('Create a new FCJs module with controller, DTOs, and services')
  .option('--ws', 'Create a WebSocket controller instead of HTTP controller')
  .action(createModule);

program
  .command('middleware <middleware-name>')
  .description('Create a new FCJs middleware')
  .action(createMiddleware);

// Show ASCII art before help text
program.addHelpText('before', fcjsAsciiArt());

program.parse();
