import { addContactLink } from "../../shared/contact";
import "./style.css";

const container = document.querySelector<HTMLElement>("#contact-link");
if (container) addContactLink(container, "radwerk@example.com");
