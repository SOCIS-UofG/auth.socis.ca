import { Permission } from "@/types/permission";
import { Role } from "@/types/role";

const config = {
  default: {
    permissions: [Permission.DEFAULT],
    roles: [Role.MEMBER],
    name: "User",
    image: "/images/default-pfp.png",
  },
};

export default config;
