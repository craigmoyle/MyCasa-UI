import { describe, expect, test, vi } from 'vitest'
import { Swiper } from './swiper.js'

const core = vi.hoisted(() => ({ on: vi.fn(), update: vi.fn(), destroy: vi.fn() }))
vi.mock('swiper', () => ({ default: vi.fn(function () { return core }) }))

describe('Swiper wrapper', () => {
	test('creates, reports, updates and destroys the instance', () => {
		const vm = { $el: {}, $emit: vi.fn(), options: { spaceBetween: 16 } }

		Swiper.mounted.call(vm)
		expect(vm.$emit).toHaveBeenCalledWith('ready', core)

		const [event, handler] = core.on.mock.calls[0]
		expect(event).toBe('observerUpdate')
		handler()
		expect(vm.$emit).toHaveBeenCalledWith('observer-update', core)

		Swiper.updated.call(vm)
		expect(core.update).toHaveBeenCalled()
		Swiper.beforeDestroy.call(vm)
		expect(core.destroy).toHaveBeenCalledWith(true, true)
	})
})
