const express = require('express')
const mongoose = require('mongoose')
const ShortUrl = require('./models/shortUrl')
const app = express()

mongoose.connect('mongodb://localhost/URLShortener')

app.set('view engine', 'ejs')
app.use(express.urlencoded({ extended: false }))

app.get('/', async (req, res) => {
  const shortUrls = await ShortUrl.find()
  res.render('index', { shortUrls: shortUrls })
})

app.post('/shortUrls', async (req, res) => {
  await ShortUrl.create({ full: req.body.fullUrl })

  res.redirect('/')
})

app.get('/:shortUrl', async (req, res, next) => {
  try {
    const shortUrl = await ShortUrl.findOneAndUpdate(
      { short: req.params.shortUrl },
      { $inc: { clicks: 1 } },
      { new: true }
    )

    if (shortUrl == null) return res.sendStatus(404)

    return res.redirect(shortUrl.full)
  } catch (error) {
    return next(error)
  }
})

app.listen(process.env.PORT || 5000)