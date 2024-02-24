import { PrismaClient } from "@prisma/client";
import { type User } from "next-auth";
import config from "./config/user.config";
import { sha256 } from "./crypto";

export class Prisma extends PrismaClient {
  constructor() {
    super();
    this.$connect();
  }

  /**
   * Get a table
   *
   * @param table The table to get
   * @returns The table
   */
  public static readonly getTable = (table: string) => {
    const global = globalThis as any;
    return global.prisma[table];
  };

  /**
   * Finds many rows in a table
   *
   * @param table The table to find in
   * @param opts The find options
   * @returns The rows found
   */
  public static readonly findMany = async <T>(
    table: string,
    opts: any
  ): Promise<T[]> => {
    try {
      const tableRef: any = Prisma.getTable(table);

      return (await tableRef.findMany(opts)) as T[];
    } catch {
      return [];
    }
  };

  /**
   * Finds a row in a table
   *
   * @param table The table to find in
   * @param opts The find options
   * @returns The row found, or null if it doesn't exist
   */
  public static readonly findOne = async <T>(
    table: string,
    opts: any
  ): Promise<T | null> => {
    try {
      const tableRef: any = Prisma.getTable(table);

      return (await tableRef.findFirst(opts)) as T;
    } catch {
      return null;
    }
  };

  /**
   * Creates a row in a table
   *
   * @param table The table to create in
   * @param opts The creation options
   * @returns The created row
   */
  public static readonly create = async <T>(
    table: string,
    opts: any
  ): Promise<T | null> => {
    try {
      const tableRef: any = Prisma.getTable(table);

      return (await tableRef.create(opts)) as T;
    } catch {
      return null;
    }
  };

  /**
   * Updates a row in a table
   *
   * @param table The table to update
   * @param where The where clause to update
   * @param data The data to update
   * @returns The updated row
   */
  public static readonly update = async <T>(
    table: string,
    data: any
  ): Promise<T | null> => {
    try {
      const tableRef: any = Prisma.getTable(table);

      return (await tableRef.update(data)) as T;
    } catch {
      return null;
    }
  };

  /**
   * Deletes a row from a table
   *
   * @param table The table to delete from
   * @param opts The delete options
   * @returns The deleted row
   */
  public static readonly delete = async <T>(
    table: string,
    opts: any
  ): Promise<T | null> => {
    try {
      const tableRef: any = Prisma.getTable(table);

      return (await tableRef.delete(opts)) as T;
    } catch {
      return null;
    }
  };

  /**
   * Get an user by their email
   *
   * @param email The email to get
   * @returns The user
   */
  public static readonly getUserByEmailNoPassword = async (
    email: string
  ): Promise<User | null> => {
    return await Prisma.findOne("user", {
      where: {
        email,
      },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        secret: true,
        permissions: true,
        roles: true,

        password: false, // Do not include the password
      },
    });
  };

  /**
   * Validate the user's credentials
   *
   * @param email The user's email
   * @param password The user's password
   * @returns The user
   */
  public static readonly validateUserCredentials = async (
    email: string,
    password: string
  ): Promise<User | null> => {
    return await Prisma.findOne("user", {
      where: {
        email,
        password,
      },
    });
  };

  /**
   * Create a new user in the database
   * @param name The user's name
   * @param email The user's email
   * @param image The user's image
   * @param secret The user's secret
   */
  public static readonly createUser = async (
    id: string,
    name: string,
    email: string,
    password: string,
    image: string,
    secret: string
  ): Promise<User | null> => {
    const hashedPassword = await sha256(password);

    return await Prisma.create("user", {
      data: {
        id,
        secret,
        email,
        password: hashedPassword,
        name: name || config.default.name,
        image: image || config.default.image,
        permissions: config.default.permissions,
        roles: config.default.roles,
      },
    });
  };

  /**
   * Update the user's password
   * @param password The user's password
   * @param userSecret The user's secret
   */
  public static readonly updateUserPassword = async (
    userSecret: string,
    password: string
  ): Promise<User | null> => {
    return await Prisma.update("user", {
      where: {
        secret: userSecret,
      },
      data: {
        password,
      },
    });
  };
}

// create a global prisma instance
const global = globalThis as any;
if (!global.prisma) {
  global.prisma = new Prisma();
}
