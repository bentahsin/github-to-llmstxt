import { Octokit } from "octokit";
import { config } from "../config/env";
import { IRepository, IUserProfile } from "../interfaces";

type RepoItem = Awaited<ReturnType<InstanceType<typeof Octokit>['rest']['repos']['listForUser']>>['data'][number];

export class GitHubService {
  private octokit: Octokit;

  constructor() {
    this.octokit = new Octokit({ auth: config.GITHUB_TOKEN });
  }

  async getUserProfile(username: string): Promise<IUserProfile> {
    try {
      const { data } = await this.octokit.rest.users.getByUsername({ username });
      return {
        username: data.login,
        name: data.name ?? null,
        bio: data.bio ?? null,
        publicRepos: data.public_repos,
        profileUrl: data.html_url,
      };
    } catch (error) {
      throw new Error(`User not found: ${username}`);
    }
  }

  async getPublicRepositories(username: string): Promise<IRepository[]> {
    const { data } = await this.octokit.rest.repos.listForUser({
      username,
      type: "owner",
      sort: "updated",
      per_page: 100,
    });

    const publicRepos = data.filter((repo: RepoItem) => !repo.private);

    return publicRepos.map((repo: RepoItem) => ({
      name: repo.name,
      fullName: repo.full_name,
      description: repo.description,
      htmlUrl: repo.html_url,
      language: repo.language ?? null,
      defaultBranch: repo.default_branch ?? "main",
    }));
  }

  async getReadmeContent(owner: string, repo: string): Promise<string | null> {
    try {
      const { data } = await this.octokit.rest.repos.getReadme({
        owner,
        repo,
        mediaType: {
          format: "raw",
        },
      });

      return data as unknown as string;
    } catch (error) {
      return null;
    }
  }
}