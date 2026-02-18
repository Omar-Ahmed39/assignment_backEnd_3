const fs = require('node:fs')
const zlib = require('node:zlib')
const http = require('node:http')

// const readStream = fs.createReadStream('./core_modules/q1/big.txt',{encoding:"utf-8"})
// readStream.on("data",(data)=>{
//     console.log(data);
// })


// const readStream = fs.createReadStream('./core_modules/q2/source.txt',{encoding:"utf-8"})
// const writeStream = fs.createWriteStream('./core_modules/q2/dest.txt')
// readStream.pipe(writeStream)


// const readStream = fs.createReadStream('./core_modules/q3/data.txt',{encoding:"utf-8"})
// const writeStream = fs.createWriteStream('./core_modules/q3/data.txt.gz')
// readStream.pipe(zlib.createGzip()).pipe(writeStream)


const server = http.createServer((req, res) => {

    const { url , method } = req

    if (url == '/user' && method == "POST") {
        let data = ""
        req.on('data', (chunck) => {
            data += chunck
        })

        req.on("end", () => {
            data = JSON.parse(data)
            let oldData = JSON.parse(fs.readFileSync('./users.json', { encoding: "utf-8" }))

            for (let index = 0; index < oldData.length; index++) {
                if (oldData[index].email === data.email) {
                    res.writeHead('400', { "content-type": "application/json" })
                    res.write(JSON.stringify({ message: "Email already exist" }))
                    return res.end()
                }
            }

            oldData.push(data)
            oldData = JSON.stringify(oldData)
            fs.writeFileSync('./users.json', oldData)
            res.writeHead('201', "ok", { "content-type": "application/json" })
            res.write(JSON.stringify({ message: "User added successfully" }))
            res.end()
        })
    }

    if (url.startsWith('/user') && method === "PATCH") {
        let data = ''
        req.on("data", (chunck) => {
            data += chunck
        })

        req.on("end", () => {
            data = JSON.parse(data)

            const id = url.split('/')[2]

            let oldData = JSON.parse(fs.readFileSync('./users.json', { encoding: "utf-8" }))
            const indexOfUser = oldData.findIndex((user) => {
                return user.id == id
            })

            if (indexOfUser >= 0) {
                oldData[indexOfUser].name = data.name
                fs.writeFileSync('./users.json',JSON.stringify(oldData))
                res.writeHead("200", { "content-type": "application/json" })
                res.write(JSON.stringify({ message: "user name updated successfully" }))
                res.end()
            } else {
                res.writeHead("400", { "content-type": "application/json" })
                res.write(JSON.stringify({ message: "user ID not found" }))
                res.end()
            }

        })
    }

    if (url.startsWith('/user') && method === "DELETE") {   

        req.resume()
        req.on("end", () => {

            const id = url.split('/')[2]

            let oldData = JSON.parse(fs.readFileSync('./users.json', { encoding: "utf-8" }))
            const indexOfUser = oldData.findIndex((user) => {
                return user.id == id
            })
            console.log(indexOfUser);
            if (indexOfUser >= 0) {
                oldData.splice(indexOfUser,1)
                fs.writeFileSync('./users.json',JSON.stringify(oldData))
                res.writeHead("200", { "content-type": "application/json" })
                res.write(JSON.stringify({ message: "user deleted updated successfully" }))
                res.end()
            } else {
                res.writeHead("400", { "content-type": "application/json" })
                res.write(JSON.stringify({ message: "user ID not found" }))
                res.end()
            }

        })
    }

    if (url == '/user' && method == "GET") {

        req.resume()
        req.on("end", () => {
            let oldData = JSON.parse(fs.readFileSync('./users.json', { encoding: "utf-8" }))
            res.writeHead('201', "ok", { "content-type": "application/json" })
            res.write(JSON.stringify(oldData))
            res.end()
        })
    }

    if (url.startsWith('/user') && method === "GET") {   

        req.resume()
        req.on("end", () => {

            const id = url.split('/')[2]

            let oldData = JSON.parse(fs.readFileSync('./users.json', { encoding: "utf-8" }))
            const indexOfUser = oldData.findIndex((user) => {
                return user.id == id
            })
            console.log(indexOfUser);
            if (indexOfUser >= 0) {

                res.writeHead("200", { "content-type": "application/json" })
                res.write(JSON.stringify(oldData[indexOfUser]))
                res.end()
            } else {
                res.writeHead("400", { "content-type": "application/json" })
                res.write(JSON.stringify({ message: "user not found" }))
                res.end()
            }
        })
    }
})
const port = 3000
server.listen(port, () => {
    console.log("server start at port ", port);
})