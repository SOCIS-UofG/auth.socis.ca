import { Permission } from "@/types/global/permission";
import { Role } from "@/types/global/role";

const config = {
  default: {
    permissions: [Permission.DEFAULT],
    roles: [Role.MEMBER],
    name: "User",
    image: "/images/default-profile-image.png",
  },
  max: {
    name: 50,
    password: 32,
  },
  min: {
    name: 1,
    password: 8,
  },
};

export default config;
