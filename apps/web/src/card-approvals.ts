import React from 'react';
import type { components } from '../../../packages/contracts/generated';
import { cardStyles } from '../../../packages/brand/render-card.mjs';
import { ApiError, apiJson } from './api-client';

type Approvals = components['schemas']['BrandCardApprovals'];
type Write = components['schemas']['BrandCardApprovalsWrite'];
export default function useCardApprovals() {
  const [value, setValue] = React.useState<Approvals>();
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState('');
  const pending = React.useRef<Write | undefined>(undefined);
  const flight = React.useRef(false);
  const controller = React.useRef<AbortController | undefined>(undefined);
  const load = React.useCallback(async () => {
    if (flight.current) return;
    controller.current?.abort();
    const abort = new AbortController();
    controller.current = abort;
    setBusy(true);
    try {
      const result = await apiJson<Approvals>('/settings/brand-card-approvals', {
        signal: abort.signal,
      });
      if (!abort.signal.aborted) {
        setValue(result);
        pending.current = undefined;
        setError('');
      }
    } catch {
      if (!abort.signal.aborted) setError('approvalsLoadError');
    } finally {
      if (!abort.signal.aborted) setBusy(false);
    }
  }, []);
  React.useEffect(() => {
    void load();
    return () => controller.current?.abort();
  }, [load]);
  const retry = async () => {
    if (flight.current || !pending.current) return;
    flight.current = true;
    setBusy(true);
    setError('');
    try {
      setValue(
        await apiJson<Approvals>('/settings/brand-card-approvals', { body: pending.current }),
      );
      pending.current = undefined;
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 409) {
        pending.current = undefined;
        setError('approvalsConflict');
      } else if (failure instanceof ApiError && [400, 401, 403].includes(failure.status)) {
        pending.current = undefined;
        setError('approvalsSaveError');
      } else setError('approvalsUnknown');
    } finally {
      flight.current = false;
      setBusy(false);
    }
  };
  const toggle = (id: string) => {
    if (!value || busy || error || flight.current || pending.current) return;
    const approved = new Set<string>(value.approved);
    if (approved.has(id)) approved.delete(id);
    else approved.add(id);
    pending.current = {
      approved: cardStyles.filter((id) => approved.has(id)) as Write['approved'],
      version: value.version,
      operationId: crypto.randomUUID(),
    };
    void retry();
  };
  return { value, busy, error, load, retry, toggle, canRetry: !!pending.current };
}
