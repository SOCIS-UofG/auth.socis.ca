import { Permission } from "@/types/permission";
import { Role } from "@/types/role";
import { genId } from "../crypto";

const config = {
  default: {
    permissions: [Permission.DEFAULT],
    roles: [Role.MEMBER],
    name: "User",
    image: "/images/default-pfp.png",
    password: async () => await genId(),
  },
};

export default config;
