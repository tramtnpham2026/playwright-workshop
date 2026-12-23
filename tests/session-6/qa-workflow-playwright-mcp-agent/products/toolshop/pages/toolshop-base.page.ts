import { BasePage } from '../../../shared/pages/base.page';
import { HeaderComponent } from '../components/header.component';
import { ToastComponent } from '../components/toast.component';

/** Base of every Toolshop page: composes the navbar and the toasts. Not registered in the index. */
export abstract class ToolshopBasePage extends BasePage {
  header = new HeaderComponent(this.page);
  toast = new ToastComponent(this.page);
}
