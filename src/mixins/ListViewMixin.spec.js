import { describe, expect, test, vi } from 'vitest'
import mixin from './ListViewMixin.js'

describe('file selection', () => {
	test('ticking a box records it and tells the file panel', () => {
		const vm = { selectList: [], listData: [{ isSelected: true }], $emit: vi.fn() }
		vm.updateDatas = mixin.methods.updateDatas.bind(vm)
		mixin.methods.handleCheckboxInput.call(vm, true, 0)
		expect(vm.selectList).toEqual([0])
		expect(vm.$emit.mock.calls.map(([event]) => event)).toEqual(['update:listData', 'change'])
		mixin.methods.handleCheckboxInput.call(vm, false, 0)
		expect(vm.selectList).toEqual([])
	})
})
