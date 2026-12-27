import { ReactNode, useEffect, useRef } from 'react';
export function Dialog({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog className="cat-dialog" aria-label={title} ref={ref} onCancel={close}>
      <div className="cat-page-header">
        <h2>{title}</h2>
        <button className="icon" aria-label="Close" onClick={close}>
          ×
        </button>
      </div>
      {children}
    </dialog>
  );
}
