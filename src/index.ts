import fs from 'fs/promises';
import { config } from './config/env';
import { GitHubService } from './services/githubService';
import { GenerateLlmTxtUseCase } from './use-cases/generateLlmTxt';
import { extractUsernameFromUrl } from './utils/url-parser';

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.error("❌ Usage: npm start <github-profile-url>");
    process.exit(1);
  }

  const inputUrl = args[0];
  try {
    const username = extractUsernameFromUrl(inputUrl);
    const githubService = new GitHubService();
    const useCase = new GenerateLlmTxtUseCase(githubService);
    const content = await useCase.generate(username);

    await fs.writeFile(config.OUTPUT_FILE, content, 'utf-8');
    console.log(`✅ Successfully created ${config.OUTPUT_FILE} for user ${username}`);
  } catch (error) {
    if (error instanceof Error) {
      console.error(`❌ Error: ${error.message}`);
    } else {
      console.error("❌ An unexpected error occurred.");
    }
    process.exit(1);
  }
}

main();