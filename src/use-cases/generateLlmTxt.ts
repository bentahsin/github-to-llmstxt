import { GitHubService } from "../services/githubService";
import { IRepoContent, IGeneratorService } from "../interfaces";

export class GenerateLlmTxtUseCase implements IGeneratorService {
  constructor(private githubService: GitHubService) {}

  async generate(username: string): Promise<string> {
    console.log(`🔍 Fetching profile for: ${username}...`);
    const profile = await this.githubService.getUserProfile(username);

    console.log(`📦 Fetching repositories (Total: ${profile.publicRepos})...`);
    const repos = await this.githubService.getPublicRepositories(username);

    const profileReadme = await this.githubService.getReadmeContent(username, username);

    console.log(`📄 Fetching READMEs for ${repos.length} repositories...`);
    
    const repoContents: IRepoContent[] = await Promise.all(
      repos.map(async (repo) => {
        if (repo.name === username) return { repository: repo, readmeContent: null };

        const content = await this.githubService.getReadmeContent(username, repo.name);
        return {
          repository: repo,
          readmeContent: content
        };
      })
    );

    return this.formatOutput(profile, profileReadme, repoContents);
  }

  private formatOutput(
    profile: Awaited<ReturnType<GitHubService['getUserProfile']>>,
    profileReadme: string | null,
    repos: IRepoContent[]
  ): string {
    const lines: string[] = [];

    lines.push(`# LLM Context for GitHub User: ${profile.username}`);
    lines.push(`- **Name:** ${profile.name || "N/A"}`);
    lines.push(`- **Bio:** ${profile.bio || "N/A"}`);
    lines.push(`- **URL:** ${profile.profileUrl}`);
    lines.push(`- **Generated At:** ${new Date().toISOString()}`);
    lines.push(`\n---\n`);

    if (profileReadme) {
      lines.push(`## 👤 Profile README`);
      lines.push(profileReadme);
      lines.push(`\n---\n`);
    }

    lines.push(`## 📚 Public Repositories`);
    const validRepos = repos.filter(r => r.readmeContent !== null);

    validRepos.forEach((item) => {
      const { repository, readmeContent } = item;
      lines.push(`\n### 📦 Repo: ${repository.name}`);
      lines.push(`- **Description:** ${repository.description || "No description"}`);
      lines.push(`- **Language:** ${repository.language || "Unknown"}`);
      lines.push(`- **Link:** ${repository.htmlUrl}`);
      lines.push(`\n#### README.md`);
      lines.push("```markdown");
      lines.push(readmeContent!);
      lines.push("```");
      lines.push(`\n---\n`);
    });

    return lines.join("\n");
  }
}