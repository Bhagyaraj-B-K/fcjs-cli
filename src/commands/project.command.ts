import fs from 'fs-extra';
import path from 'path';
import colors from 'colors';
import { spawn } from 'child_process';
import simpleGit from 'simple-git';
import { fcjsAsciiArt } from '../utils/string.utils';

const TEMPLATE_REPO_URL = 'https://github.com/Bhagyaraj-B-K/fcjs-example.git';

export async function createProject(projectName: string): Promise<void> {
  try {
    console.log(fcjsAsciiArt());
    console.log(colors.blue('Creating FCJs project...'));
    console.log(`Project name: ${colors.green(projectName)}`);

    const targetPath = path.join(process.cwd(), projectName);

    // Check if project directory already exists
    if (await fs.pathExists(targetPath)) {
      console.error(
        colors.red(`Error: Directory '${projectName}' already exists!`),
      );
      process.exit(1);
    }

    // Clone the template repository
    console.log(colors.yellow('Downloading template from GitHub...'));
    const git = simpleGit();

    try {
      await git.clone(TEMPLATE_REPO_URL, targetPath, ['--depth', '1']);
    } catch (_) {
      console.error(
        colors.red('Error: Failed to download template from GitHub'),
      );
      console.error(
        colors.red('Make sure you have internet connection and git installed'),
      );
      process.exit(1);
    }

    // Remove .git directory to decouple from template repo
    const gitDir = path.join(targetPath, '.git');
    if (await fs.pathExists(gitDir)) {
      await fs.remove(gitDir);
    }

    // Update package.json with new project name
    console.log(colors.yellow('Updating project configuration...'));
    const packageJsonPath = path.join(targetPath, 'package.json');

    if (await fs.pathExists(packageJsonPath)) {
      const packageJson = await fs.readJson(packageJsonPath);
      packageJson.name = projectName;
      // Remove any existing repository info since this is a new project
      delete packageJson.repository;
      delete packageJson.homepage;
      await fs.writeJson(packageJsonPath, packageJson, { spaces: 2 });
    }

    console.log(
      colors.green(`Successfully created FCJs project '${projectName}'`),
    );

    // Install dependencies
    console.log(colors.yellow('\nInstalling dependencies...'));

    await new Promise<void>((resolve, reject) => {
      const npmInstall = spawn('npm', ['install'], {
        cwd: targetPath,
        stdio: 'inherit',
        shell: true,
      });

      npmInstall.on('close', (code) => {
        if (code === 0) {
          resolve();
        } else {
          reject(new Error(`npm install failed with code ${code}`));
        }
      });
    });

    console.log(colors.green('\nProject setup complete!'));
    console.log(colors.bold('\nTo start developing:'));
    console.log(`  ${colors.cyan('cd')} ${projectName}`);
    console.log(`  ${colors.cyan('npm run dev')}`);
  } catch (error) {
    console.error(colors.red('Error creating project:'), error);
    process.exit(1);
  }
}
