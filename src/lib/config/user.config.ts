import { Permission } from "@/types/global/permission";
import { Role } from "@/types/global/role";

const config = {
  default: {
    permissions: [Permission.DEFAULT],
    roles: [Role.MEMBER],
    name: "User",
    image: "/images/default-profile-image.png",
  },
};

export default config;
