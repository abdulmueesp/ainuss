import { BiCategory } from "react-icons/bi";
import { IoIosList } from "react-icons/io";
import { BsCart2 } from "react-icons/bs";
import { BsCloudFog2 } from "react-icons/bs";
import { BiAddToQueue } from "react-icons/bi";
import { BsBuildingUp } from "react-icons/bs";
import { FiUsers } from "react-icons/fi";
import { SlBookOpen } from "react-icons/sl";
import { SlLayers } from "react-icons/sl";
export const menuData = [
  { id: "dashboard", icon: BiCategory, label: "Dashboard", path: "/dashboard" },
  { id: "announcement", icon: BsBuildingUp, label: "Announcement bar", path: "/announcement" },
  { id: "category", icon: SlBookOpen, label: "Category", path: "/category" },
  { id: "badges", icon: BsCloudFog2, label: "Highlight Badges", path: "/badges" },
  { id: "form", icon: BiAddToQueue, label: "Create Product", path: "/form" },
  { id: "services", icon: IoIosList, label: "Products", path: "/services" },
  { id: "items", icon: SlLayers, label: "Items", path: "/items" },
  { id: "oders", icon: BsCart2, label: "Oders", path: "/oders" },
  { id: "users", icon: FiUsers, label: "Users", path: "/users" },
];
