import { describe, expect, it } from 'vitest'
import { catalogInventory } from '../App.jsx'

describe('catalogInventory (unit)', () => {
  it('keeps saved pieces and fills the inventory with the remaining catalog designs', () => {
    const savedPiece = {
      id: 'saved-1',
      name: 'Emerald Ring',
      gem_type: 'Emerald',
      catalog_key: 'design:rings:emerald',
      category: 'rings',
      collection_id: null,
    }

    const inventory = catalogInventory([savedPiece])

    expect(inventory[0]).toEqual(savedPiece)
    expect(inventory.some(piece => piece.catalog_key === 'design:rings:emerald')).toBe(true)
    expect(inventory.filter(piece => piece.catalog_key === 'design:rings:emerald')).toHaveLength(1)
    expect(inventory.length).toBeGreaterThan(1)
  })

  it('does not add a duplicate catalog design when it is already saved', () => {
    const savedPiece = {
      id: 'saved-2',
      name: 'Ruby Ring',
      gem_type: 'Ruby',
      catalog_key: 'design:rings:ruby',
      category: 'rings',
      collection_id: null,
    }

    const inventory = catalogInventory([savedPiece])
    const matching = inventory.filter(piece => piece.catalog_key === 'design:rings:ruby')

    expect(matching).toHaveLength(1)
    expect(matching[0].id).toBe('saved-2')
  })
})
