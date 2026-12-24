const { expect } = require('chai')

const util = require('../util')

describe('util.mongoProject', function () {
  const record = {
    _id: 'abc',
    title: 'first',
    data: { field: '123', secret: 'hidden', nested: { keep: 1, drop: 2 } },
  }

  it('excludes a top-level field', function () {
    expect(util.mongoProject(record, { title: 0 })).to.not.have.property('title')
  })

  it('excludes a dotted field and keeps its siblings', function () {
    const result = util.mongoProject(record, { 'data.secret': 0 })
    expect(result.data).to.eql({ field: '123', nested: { keep: 1, drop: 2 } })
    expect(result.title).to.equal('first')
  })

  it('excludes a deeply dotted field and keeps its siblings', function () {
    const result = util.mongoProject(record, { 'data.nested.drop': 0 })
    expect(result.data).to.eql({ field: '123', secret: 'hidden', nested: { keep: 1 } })
  })

  it('does not change the record it projects', function () {
    util.mongoProject(record, { 'data.secret': 0 })
    expect(record.data.secret).to.equal('hidden')
  })

  it('excludes a dotted field inside array elements', function () {
    const withArray = { _id: 'abc', items: [{ a: 1, b: 2 }, { a: 3, b: 4 }] }
    expect(util.mongoProject(withArray, { 'items.b': 0 }).items).to.eql([{ a: 1 }, { a: 3 }])
  })
})
