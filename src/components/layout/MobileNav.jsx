import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Menu, X } from 'lucide-react';
import { SidebarContent } from './AppSidebar.jsx';

/** Menu des petits écrans, où la barre latérale est masquée. */
export function MobileNav() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog.Root onOpenChange={setIsOpen} open={isOpen}>
      <Dialog.Trigger asChild>
        <button
          aria-label="Ouvrir le menu"
          className="mr-auto flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-white/80 text-gray-900 transition-colors hover:bg-white lg:hidden"
          type="button"
        >
          <Menu aria-hidden="true" size={20} />
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-dark/40 backdrop-blur-[1px] lg:hidden" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col justify-between gap-6 overflow-y-auto bg-bg-light p-5 shadow-2xl focus:outline-none lg:hidden"
        >
          <Dialog.Title className="sr-only">Menu</Dialog.Title>
          <Dialog.Close asChild>
            <button
              aria-label="Fermer le menu"
              className="absolute right-3 top-4 flex h-11 w-11 items-center justify-center rounded-full text-gray-600 hover:bg-black/5"
              type="button"
            >
              <X aria-hidden="true" size={20} />
            </button>
          </Dialog.Close>
          <SidebarContent onNavigate={() => setIsOpen(false)} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
