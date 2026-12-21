import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import '@testing-library/jest-dom';

// ─── Next.js mocks ────────────────────────────────────────────────────────────
vi.mock('next/link', () => ({
  default: ({ href, children, className, ...rest }) => (
    <a href={href} className={className} {...rest}>{children}</a>
  ),
}));

vi.mock('next/navigation', () => ({
  usePathname: vi.fn(() => '/'),
  useRouter: vi.fn(() => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() })),
  useSearchParams: vi.fn(() => new URLSearchParams()),
}));

// ─── matchMedia mock ──────────────────────────────────────────────────────────
function mockMatchMedia(reducedMotion = false) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(query => ({
      matches: query.includes('prefers-reduced-motion') ? reducedMotion : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

// ─── IntersectionObserver mock ────────────────────────────────────────────────
beforeEach(() => {
  mockMatchMedia(false);
  window.IntersectionObserver = vi.fn().mockImplementation(() => ({
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn(),
  }));
});

afterEach(() => {
  vi.clearAllMocks();
  vi.useRealTimers();
});

import Roles from '../components/Roles';

// ─── 1. Renders without crashing ─────────────────────────────────────────────
describe('Roles section — renders', () => {
  it('renders without crashing', () => {
    expect(() => render(<Roles />)).not.toThrow();
  });

  it('renders with id="roles"', () => {
    const { container } = render(<Roles />);
    expect(container.querySelector('#roles')).toBeInTheDocument();
  });
});

// ─── 2. All five roles present in order ──────────────────────────────────────
describe('All five role labels are present in order', () => {
  it('renders Authority reviewer tab', () => {
    render(<Roles />);
    expect(screen.getByRole('tab', { name: /Authority reviewer/ })).toBeInTheDocument();
  });

  it('renders System operator tab', () => {
    render(<Roles />);
    expect(screen.getByRole('tab', { name: /System operator/ })).toBeInTheDocument();
  });

  it('renders Policy administrator tab', () => {
    render(<Roles />);
    expect(screen.getByRole('tab', { name: /Policy administrator/ })).toBeInTheDocument();
  });

  it('renders Operations manager tab', () => {
    render(<Roles />);
    expect(screen.getByRole('tab', { name: /Operations manager/ })).toBeInTheDocument();
  });

  it('renders Decision reviewer tab', () => {
    render(<Roles />);
    expect(screen.getByRole('tab', { name: /Decision reviewer/ })).toBeInTheDocument();
  });

  it('roles are in correct order', () => {
    render(<Roles />);
    const tabs = screen.getAllByRole('tab');
    expect(tabs.length).toBe(5);
    expect(tabs[0]).toHaveTextContent('Authority reviewer');
    expect(tabs[1]).toHaveTextContent('System operator');
    expect(tabs[2]).toHaveTextContent('Policy administrator');
    expect(tabs[3]).toHaveTextContent('Operations manager');
    expect(tabs[4]).toHaveTextContent('Decision reviewer');
  });
});

// ─── 3. Default active role is Authority reviewer ─────────────────────────────
describe('Default active role is Authority reviewer', () => {
  it('Authority reviewer tab has aria-selected="true" by default', () => {
    render(<Roles />);
    const tab = screen.getByRole('tab', { name: /Authority reviewer/ });
    expect(tab).toHaveAttribute('aria-selected', 'true');
  });

  it('other tabs have aria-selected="false" by default', () => {
    render(<Roles />);
    const otherTabs = [
      screen.getByRole('tab', { name: /System operator/ }),
      screen.getByRole('tab', { name: /Policy administrator/ }),
      screen.getByRole('tab', { name: /Operations manager/ }),
      screen.getByRole('tab', { name: /Decision reviewer/ }),
    ];
    otherTabs.forEach(tab => {
      expect(tab).toHaveAttribute('aria-selected', 'false');
    });
  });

  it('active tab has tabIndex=0', () => {
    render(<Roles />);
    const tab = screen.getByRole('tab', { name: /Authority reviewer/ });
    expect(tab).toHaveAttribute('tabindex', '0');
  });

  it('inactive tabs have tabIndex=-1', () => {
    render(<Roles />);
    const tabs = screen.getAllByRole('tab');
    const inactive = tabs.filter(t => t.getAttribute('aria-selected') === 'false');
    inactive.forEach(t => expect(t).toHaveAttribute('tabindex', '-1'));
  });
});

// ─── 4. Authority reviewer panel shows Format A headings ─────────────────────
describe('Authority reviewer panel — Format A', () => {
  it('shows "In scope" heading', () => {
    render(<Roles />);
    // The tabpanel should contain the "In scope" heading
    const panel = screen.getByRole('tabpanel');
    const inScope = panel.querySelector('.rol-scope-in h4');
    expect(inScope).toBeInTheDocument();
    expect(inScope).toHaveTextContent('In scope');
  });

  it('shows "Not in scope" heading', () => {
    render(<Roles />);
    const panel = screen.getByRole('tabpanel');
    const notInScope = panel.querySelector('.rol-scope-out h4');
    expect(notInScope).toBeInTheDocument();
    expect(notInScope).toHaveTextContent('Not in scope');
  });

  it('shows reviewer in-scope content', () => {
    render(<Roles />);
    expect(screen.getByText(/Review candidate authority against source evidence/)).toBeInTheDocument();
  });

  it('does not show illustrative badge for Format A', () => {
    render(<Roles />);
    const panel = screen.getByRole('tabpanel');
    const badge = panel.querySelector('.rol-illustrative-badge');
    expect(badge).not.toBeInTheDocument();
  });
});

// ─── 5. System operator panel shows Format A headings ────────────────────────
describe('System operator panel — Format A', () => {
  it('shows "In scope" and "Not in scope" headings', async () => {
    vi.useFakeTimers();
    render(<Roles />);
    const tab = screen.getByRole('tab', { name: /System operator/ });
    await act(async () => {
      fireEvent.click(tab);
      vi.runAllTimers();
    });
    const panel = screen.getByRole('tabpanel');
    expect(panel.querySelector('.rol-scope-in h4')).toHaveTextContent('In scope');
    expect(panel.querySelector('.rol-scope-out h4')).toHaveTextContent('Not in scope');
  });

  it('shows system operator in-scope content', async () => {
    vi.useFakeTimers();
    render(<Roles />);
    const tab = screen.getByRole('tab', { name: /System operator/ });
    await act(async () => {
      fireEvent.click(tab);
      vi.runAllTimers();
    });
    expect(screen.getByText(/Request authorization evaluations within an assigned scope/)).toBeInTheDocument();
  });
});

// ─── 6. Policy administrator shows illustrative badge ────────────────────────
describe('Policy administrator panel — Format B', () => {
  it('shows "Illustrative institutional responsibility" badge', async () => {
    vi.useFakeTimers();
    render(<Roles />);
    const tab = screen.getByRole('tab', { name: /Policy administrator/ });
    await act(async () => {
      fireEvent.click(tab);
      vi.runAllTimers();
    });
    expect(screen.getByText('Illustrative institutional responsibility')).toBeInTheDocument();
  });

  it('does NOT show "In scope" heading', async () => {
    vi.useFakeTimers();
    render(<Roles />);
    const tab = screen.getByRole('tab', { name: /Policy administrator/ });
    await act(async () => {
      fireEvent.click(tab);
      vi.runAllTimers();
    });
    const panel = screen.getByRole('tabpanel');
    const inScopeEl = panel.querySelector('.rol-scope-in');
    expect(inScopeEl).not.toBeInTheDocument();
  });

  it('shows "Responsible for" heading', async () => {
    vi.useFakeTimers();
    render(<Roles />);
    const tab = screen.getByRole('tab', { name: /Policy administrator/ });
    await act(async () => {
      fireEvent.click(tab);
      vi.runAllTimers();
    });
    expect(screen.getByText('Responsible for')).toBeInTheDocument();
  });
});

// ─── 7. Operations manager shows illustrative badge ──────────────────────────
describe('Operations manager panel — Format B', () => {
  it('shows "Illustrative institutional responsibility" badge', async () => {
    vi.useFakeTimers();
    render(<Roles />);
    const tab = screen.getByRole('tab', { name: /Operations manager/ });
    await act(async () => {
      fireEvent.click(tab);
      vi.runAllTimers();
    });
    expect(screen.getByText('Illustrative institutional responsibility')).toBeInTheDocument();
  });
});

// ─── 8. Decision reviewer shows illustrative badge ───────────────────────────
describe('Decision reviewer panel — Format B', () => {
  it('shows "Illustrative institutional responsibility" badge', async () => {
    vi.useFakeTimers();
    render(<Roles />);
    const tab = screen.getByRole('tab', { name: /Decision reviewer/ });
    await act(async () => {
      fireEvent.click(tab);
      vi.runAllTimers();
    });
    expect(screen.getByText('Illustrative institutional responsibility')).toBeInTheDocument();
  });
});

// ─── 9. Clicking a role updates the active panel ─────────────────────────────
describe('Clicking a role updates the active panel', () => {
  it('clicking Operations manager shows illustrative badge', async () => {
    vi.useFakeTimers();
    render(<Roles />);
    const tab = screen.getByRole('tab', { name: /Operations manager/ });
    await act(async () => {
      fireEvent.click(tab);
      vi.runAllTimers();
    });
    expect(tab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Illustrative institutional responsibility')).toBeInTheDocument();
  });

  it('clicking System operator updates the panel from reviewer', async () => {
    vi.useFakeTimers();
    render(<Roles />);
    const reviewerTab = screen.getByRole('tab', { name: /Authority reviewer/ });
    const operatorTab = screen.getByRole('tab', { name: /System operator/ });
    expect(reviewerTab).toHaveAttribute('aria-selected', 'true');
    await act(async () => {
      fireEvent.click(operatorTab);
      vi.runAllTimers();
    });
    expect(operatorTab).toHaveAttribute('aria-selected', 'true');
    expect(reviewerTab).toHaveAttribute('aria-selected', 'false');
  });
});

// ─── 10. ArrowDown keyboard nav moves to next tab ────────────────────────────
describe('Keyboard navigation', () => {
  it('ArrowDown from Authority reviewer moves to System operator', async () => {
    vi.useFakeTimers();
    render(<Roles />);
    const reviewerTab = screen.getByRole('tab', { name: /Authority reviewer/ });
    await act(async () => {
      fireEvent.keyDown(reviewerTab, { key: 'ArrowDown' });
      vi.runAllTimers();
    });
    const operatorTab = screen.getByRole('tab', { name: /System operator/ });
    expect(operatorTab).toHaveAttribute('aria-selected', 'true');
  });

  it('ArrowDown can step through all five roles', async () => {
    vi.useFakeTimers();
    render(<Roles />);
    const tabs = screen.getAllByRole('tab');
    expect(tabs.length).toBe(5);

    for (let i = 0; i < 4; i++) {
      const currentTab = tabs[i];
      await act(async () => {
        fireEvent.keyDown(currentTab, { key: 'ArrowDown' });
        vi.runAllTimers();
      });
    }
    expect(tabs[4]).toHaveAttribute('aria-selected', 'true');
  });

  it('Home key navigates to first role', async () => {
    vi.useFakeTimers();
    render(<Roles />);
    const opTab = screen.getByRole('tab', { name: /System operator/ });
    await act(async () => {
      fireEvent.click(opTab);
      vi.runAllTimers();
    });
    await act(async () => {
      fireEvent.keyDown(opTab, { key: 'Home' });
      vi.runAllTimers();
    });
    expect(screen.getByRole('tab', { name: /Authority reviewer/ })).toHaveAttribute('aria-selected', 'true');
  });

  it('End key navigates to last role', async () => {
    vi.useFakeTimers();
    render(<Roles />);
    const reviewerTab = screen.getByRole('tab', { name: /Authority reviewer/ });
    await act(async () => {
      fireEvent.keyDown(reviewerTab, { key: 'End' });
      vi.runAllTimers();
    });
    expect(screen.getByRole('tab', { name: /Decision reviewer/ })).toHaveAttribute('aria-selected', 'true');
  });
});

// ─── 11. Footnote text ───────────────────────────────────────────────────────
describe('Footnote text is present', () => {
  it('renders footnote about preserved decision evidence', () => {
    render(<Roles />);
    expect(
      screen.getByText(/Recorded decision evidence is preserved regardless of role/i)
    ).toBeInTheDocument();
  });

  it('renders footnote about history not rewritten', () => {
    render(<Roles />);
    expect(
      screen.getByText(/Completed decision history is not rewritten/i)
    ).toBeInTheDocument();
  });
});

// ─── 12. Prohibited phrases don't appear ─────────────────────────────────────
describe('Prohibited phrases do not appear', () => {
  it('does not render "Do not imply"', () => {
    render(<Roles />);
    expect(screen.queryByText(/Do not imply/i)).not.toBeInTheDocument();
  });

  it('does not render "interface exists"', () => {
    render(<Roles />);
    expect(screen.queryByText(/interface exists/i)).not.toBeInTheDocument();
  });

  it('does not render "Additional authority required"', () => {
    render(<Roles />);
    expect(screen.queryByText(/Additional authority required/i)).not.toBeInTheDocument();
  });

  it('does not render "Denied" as a standalone decision', () => {
    render(<Roles />);
    expect(screen.queryByText(/^Denied$/)).not.toBeInTheDocument();
  });

  it('does not render "Blocked" as a standalone decision', () => {
    render(<Roles />);
    expect(screen.queryByText(/^Blocked$/)).not.toBeInTheDocument();
  });

  it('does not render "Forbidden" as a standalone decision', () => {
    render(<Roles />);
    expect(screen.queryByText(/^Forbidden$/)).not.toBeInTheDocument();
  });
});

// ─── 13. No FieldCore-staff approval language ─────────────────────────────────
describe('No FieldCore-staff approval language', () => {
  it('does not render "FieldCore approves"', () => {
    render(<Roles />);
    expect(screen.queryByText(/FieldCore approves/i)).not.toBeInTheDocument();
  });

  it('does not render "FieldCore\'s team"', () => {
    render(<Roles />);
    expect(screen.queryByText(/FieldCore's team/i)).not.toBeInTheDocument();
  });

  it('does not render "FieldCore staff"', () => {
    render(<Roles />);
    expect(screen.queryByText(/FieldCore staff/i)).not.toBeInTheDocument();
  });
});

// ─── 14. No security/compliance claims ────────────────────────────────────────
describe('No security/compliance claims', () => {
  it('does not render "SOC 2"', () => {
    render(<Roles />);
    expect(screen.queryByText(/SOC 2/i)).not.toBeInTheDocument();
  });

  it('does not render "zero trust"', () => {
    render(<Roles />);
    expect(screen.queryByText(/zero trust/i)).not.toBeInTheDocument();
  });

  it('does not render "certified"', () => {
    render(<Roles />);
    expect(screen.queryByText(/certified/i)).not.toBeInTheDocument();
  });

  it('does not render "guaranteed"', () => {
    render(<Roles />);
    expect(screen.queryByText(/guaranteed/i)).not.toBeInTheDocument();
  });
});

// ─── 15. No third-party names ─────────────────────────────────────────────────
describe('No third-party vendor names', () => {
  it('does not mention Salesforce', () => {
    render(<Roles />);
    expect(screen.queryByText(/Salesforce/i)).not.toBeInTheDocument();
  });

  it('does not mention Okta', () => {
    render(<Roles />);
    expect(screen.queryByText(/Okta/i)).not.toBeInTheDocument();
  });

  it('does not mention Microsoft', () => {
    render(<Roles />);
    expect(screen.queryByText(/Microsoft/i)).not.toBeInTheDocument();
  });
});

// ─── 16. Format B roles do NOT show "In scope" heading ───────────────────────
describe('Format B roles do not show In scope heading', () => {
  const formatBRoles = ['Policy administrator', 'Operations manager', 'Decision reviewer'];

  formatBRoles.forEach(roleName => {
    it(`${roleName} does not show In scope heading`, async () => {
      vi.useFakeTimers();
      render(<Roles />);
      const tab = screen.getByRole('tab', { name: new RegExp(roleName) });
      await act(async () => {
        fireEvent.click(tab);
        vi.runAllTimers();
      });
      const panel = screen.getByRole('tabpanel');
      const inScopeEl = panel.querySelector('.rol-scope-in');
      expect(inScopeEl).not.toBeInTheDocument();
    });
  });
});

// ─── 17. "Authorized" does not appear as a decision ──────────────────────────
describe('Section does not show "Authorized" as a decision', () => {
  it('does not render the word "Authorized" as a decision value', () => {
    render(<Roles />);
    expect(screen.queryByText(/^Authorized$/)).not.toBeInTheDocument();
  });
});

// ─── Accessibility ────────────────────────────────────────────────────────────
describe('Accessibility', () => {
  it('tablist has an accessible name', () => {
    render(<Roles />);
    expect(screen.getByRole('tablist', { name: /institutional roles/i })).toBeInTheDocument();
  });

  it('tabpanel has id="rol-panel"', () => {
    const { container } = render(<Roles />);
    expect(container.querySelector('#rol-panel')).toBeInTheDocument();
  });

  it('tabpanel role is present', () => {
    render(<Roles />);
    expect(screen.getByRole('tabpanel')).toBeInTheDocument();
  });

  it('all tab buttons have role="tab"', () => {
    render(<Roles />);
    const tabs = screen.getAllByRole('tab');
    expect(tabs.length).toBe(5);
  });

  it('section headline is present', () => {
    render(<Roles />);
    expect(screen.getByText('Authority stays with the institution.')).toBeInTheDocument();
  });

  it('section aria-labelledby points to heading', () => {
    const { container } = render(<Roles />);
    const section = container.querySelector('#roles');
    expect(section).toHaveAttribute('aria-labelledby', 'rol-heading');
  });
});

// ─── Content checks ───────────────────────────────────────────────────────────
describe('Section content', () => {
  it('renders "Example responsibility model" label', () => {
    render(<Roles />);
    expect(screen.getByText(/Example responsibility model/i)).toBeInTheDocument();
  });

  it('renders secondary heading "FieldCore makes responsibility explicit."', () => {
    render(<Roles />);
    expect(screen.getByText('FieldCore makes responsibility explicit.')).toBeInTheDocument();
  });

  it('renders architectural statement about not replacing institutional responsibility', () => {
    render(<Roles />);
    expect(screen.getByText('It does not replace it.')).toBeInTheDocument();
  });

  it('renders boundary primary text', () => {
    render(<Roles />);
    expect(
      screen.getByText(/Verify authority ≠ Administer policy ≠ Review decisions ≠ Execute action/)
    ).toBeInTheDocument();
  });

  it('renders scale note for small institution', () => {
    render(<Roles />);
    expect(screen.getByText(/Small institution/i)).toBeInTheDocument();
  });

  it('renders scale note for large enterprise', () => {
    render(<Roles />);
    expect(screen.getByText(/Large enterprise/i)).toBeInTheDocument();
  });
});
