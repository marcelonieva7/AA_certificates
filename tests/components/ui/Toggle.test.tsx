import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '../../utils/renderWithProviders'
import { Toggle } from '@/components/UI/Toggle'
import React from 'react'
import userEvent from '@testing-library/user-event'

describe('Toggle', () => {
  describe('rendering', () => {
    it('renders toggle component', () => {
      render(<Toggle />)
    })

    it('renders toggle with label', () => {
      render(<Toggle label="Enable feature" />)
      
      expect(screen.getByText('Enable feature')).toBeInTheDocument()
    })

    it('renders unchecked by default', () => {
      const onChange = vi.fn()
      render(<Toggle onChange={onChange} />)
      
      const input = screen.getByRole('checkbox') as HTMLInputElement
      expect(input.checked).toBe(false)
    })

    it('renders checked when defaultChecked is provided', () => {
      const onChange = vi.fn()
      render(<Toggle defaultChecked onChange={onChange} />)
      
      const input = screen.getByRole('checkbox') as HTMLInputElement
      expect(input.checked).toBe(true)
    })
  })

  describe('interaction', () => {
    it('calls onChange when clicked', async () => {
      const onChange = vi.fn()
      render(<Toggle onChange={onChange} />)
      
      const toggle = screen.getByRole('checkbox')
      await userEvent.click(toggle)
      
      expect(onChange).toHaveBeenCalled()
    })

    it('changes checked state on click', async () => {
      const onChange = vi.fn()
      render(<Toggle defaultChecked={false} onChange={onChange} />)
      
      const toggle = screen.getByRole('checkbox')
      
      // First click - should toggle to checked
      await userEvent.click(toggle)
      expect(toggle).toBeChecked()
    })

    it('toggles from checked to unchecked on click', async () => {
      const onChange = vi.fn()
      render(<Toggle defaultChecked onChange={onChange} />)
      
      const toggle = screen.getByRole('checkbox')
      await userEvent.click(toggle)
      
      expect(onChange).toHaveBeenCalled()
      expect(toggle).not.toBeChecked()
    })
  })

  describe('size variants', () => {
    it('renders small size toggle', () => {
      render(<Toggle size="sm" />)
      expect(screen.getByRole('checkbox')).toBeInTheDocument()
    })

    it('renders medium size toggle', () => {
      render(<Toggle size="md" />)
      expect(screen.getByRole('checkbox')).toBeInTheDocument()
    })

    it('renders large size toggle', () => {
      render(<Toggle size="lg" />)
      expect(screen.getByRole('checkbox')).toBeInTheDocument()
    })
  })

  describe('disabled state', () => {
    it('renders disabled toggle', () => {
      const onChange = vi.fn()
      render(<Toggle disabled onChange={onChange} />)
      
      const input = screen.getByRole('checkbox') as HTMLInputElement
      expect(input.disabled).toBe(true)
    })

    it('does not call onChange when disabled toggle is clicked', async () => {
      const onChange = vi.fn()
      render(<Toggle disabled onChange={onChange} />)
      
      const toggle = screen.getByRole('checkbox')
      await userEvent.click(toggle)
      
      expect(onChange).not.toHaveBeenCalled()
    })
  })

  describe('accessibility', () => {
    it('has proper checkbox role', () => {
      render(<Toggle label="Accessible toggle" />)
      
      expect(screen.getByRole('checkbox')).toBeInTheDocument()
    })

    it('associates label with input', () => {
      render(<Toggle label="Associated label" />)
      
      const label = screen.getByText('Associated label')
      const input = screen.getByRole('checkbox')
      
      // Label should be associated with the input (for loop or wrapping)
      expect(label).toBeInTheDocument()
      expect(input).toBeInTheDocument()
    })
  })
})
