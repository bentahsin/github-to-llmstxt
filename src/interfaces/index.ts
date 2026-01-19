export interface IRepository {
  name: string;
  fullName: string;
  description: string | null;
  htmlUrl: string;
  language: string | null;
  defaultBranch: string;
}

export interface IRepoContent {
  repository: IRepository;
  readmeContent: string | null;
}

export interface IUserProfile {
  username: string;
  name: string | null;
  bio: string | null;
  publicRepos: number;
  profileUrl: string;
}

export interface IGeneratorService {
  generate(username: string): Promise<string>;
}