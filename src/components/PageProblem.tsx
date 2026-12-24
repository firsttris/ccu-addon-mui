import type { ErrorComponentProps } from '@tanstack/react-router';
import { Button } from './ui/button';
import { usePageTitle } from '../contexts/PageTitleContext';
import { m } from '../paraglide/messages';

// What the router shows instead of its own English texts: a page that
// failed, and an address that leads nowhere

const Problem = ({ title, text, detail }: { title: string; text: string; detail?: string }) => {
  usePageTitle(title);
  return (
    <div role="alert" className="mx-auto flex max-w-lg flex-col items-start gap-4 px-4 pt-[12vh] pb-10">
      <h1 className="text-xl font-semibold">{title}</h1>
      <p className="text-muted-foreground">{text}</p>
      <div className="flex flex-wrap gap-2">
        {/* Loads the app anew, not only the page: after an update of the
            add-on the parts this page needs have new names */}
        {detail !== undefined && (
          <Button type="button" onClick={() => window.location.reload()}>
            {m.UPDATE_RELOAD()}
          </Button>
        )}
        <Button variant={detail === undefined ? 'default' : 'outline'} asChild>
          <a href={import.meta.env.BASE_URL}>{m.PAGE_TO_START()}</a>
        </Button>
      </div>
      {detail && (
        <details className="w-full text-sm text-muted-foreground">
          <summary className="cursor-pointer">{m.PAGE_FAILED_DETAIL()}</summary>
          <pre className="mt-2 rounded-lg bg-muted p-3 break-words whitespace-pre-wrap">{detail}</pre>
        </details>
      )}
    </div>
  );
};

export const PageFailed = ({ error }: ErrorComponentProps) => (
  <Problem
    title={m.PAGE_FAILED()}
    text={m.PAGE_FAILED_TEXT()}
    detail={error instanceof Error ? error.message : String(error)}
  />
);

export const PageNotFound = () => <Problem title={m.PAGE_NOT_FOUND()} text={m.PAGE_NOT_FOUND_TEXT()} />;
