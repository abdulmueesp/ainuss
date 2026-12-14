import { BiCategory } from "react-icons/bi";
import { BiAddToQueue } from "react-icons/bi";
import { GiFlowerPot } from "react-icons/gi";
import { FaMicrophoneLines } from "react-icons/fa6";
import { FaUsersGear } from "react-icons/fa6";
import { ImUsers } from "react-icons/im";
import { IoMdCart } from "react-icons/io";
import { IoIosUmbrella } from "react-icons/io";
import { IoGiftSharp } from "react-icons/io5";
export const menuData = [
  { id: "dashboard", icon: BiCategory, label: "Dashboard", path: "/dashboard" },
  { id: "announcement", icon: FaMicrophoneLines, label: "Announcement bar", path: "/announcement" },
  { id: "category", icon: FaUsersGear, label: "Category", path: "/category" },
  { id: "badges", icon: IoIosUmbrella, label: "Highlight Badges", path: "/badges" },
  { id: "items", icon: IoGiftSharp, label: "Items", path: "/items" },
  { id: "hampers", icon: GiFlowerPot, label: "Hampers", path: "/hampers" },
  { id: "form", icon: BiAddToQueue, label: "Create hamper", path: "/form" },
  { id: "oders", icon: IoMdCart, label: "Oders", path: "/oders" },
  { id: "users", icon: ImUsers, label: "Users", path: "/users" },
];
