import { render, screen, fireEvent } from '@testing-library/react'
import { LocalizationProvider, useLocalization } from './localization-provider'
import { Button } from '@/components/ui/button'

const TestComponent = () => {
    const { t, language, setLanguage } = useLocalization()
    return (
        <div>
            <span data-testid="lang">{language}</span>
            <span data-testid="text">{t('nav.home')}</span>
            <Button onClick={() => setLanguage('ur')}>Switch to Urdu</Button>
        </div>
    )
}

describe('LocalizationProvider', () => {
    it('provides default language as english', () => {
        render(
            <LocalizationProvider>
                <TestComponent />
            </LocalizationProvider>
        )
        expect(screen.getByTestId('lang')).toHaveTextContent('en')
        expect(screen.getByTestId('text')).toHaveTextContent('Home')
    })

    it('switches language to urdu', () => {
        render(
            <LocalizationProvider>
                <TestComponent />
            </LocalizationProvider>
        )

        fireEvent.click(screen.getByText('Switch to Urdu'))

        expect(screen.getByTestId('lang')).toHaveTextContent('ur')
        expect(screen.getByTestId('text')).toHaveTextContent('ہوم')
    })
})
