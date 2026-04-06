import chalk from 'chalk'
import inquirer from 'inquirer'
import fs from 'fs'

console.log(chalk.bgGreen.black(' Bem-vindo ao Accounts! '))

operation()

function operation() {
    inquirer.prompt([
        { 
            type: 'list', 
            name: 'operation', 
            message: 'O que você deseja fazer?', 
            choices: ['criar conta', 'consultar saldo', 'depositar', 'sacar dinheiro', 'sair'] 
        }
    ])
    .then((answer) => {
        const action = answer.operation

        if (action === 'criar conta') {
            createAccount()
        } else if (action === 'consultar saldo') {
            getAccountBalance()
        } else if (action === 'depositar') {
            deposit()
        } else if (action === 'sacar dinheiro') {
            withdraw()
        } else if (action === 'sair') {
            console.log(chalk.bgRed.black(' Obrigado por usar o Accounts! '))
            process.exit()
        }
    })
    .catch((err) => console.log(err))
}

function createAccount() {
    console.log(chalk.bgBlue.black(' Parabéns por escolher o nosso Banco!'))
    console.log(chalk.green(' Defina as opções da sua conta a seguir: '))
    buildAccount()
}

function buildAccount() {
    inquirer.prompt([
        {
            name: 'accountName',
            message: 'Digite um nome para a sua conta: ',
        }
    ]).then((answer) => {
        const accountName = answer.accountName

        if (!fs.existsSync('accounts')) {
            fs.mkdirSync('accounts')
        }

        if (fs.existsSync(`accounts/${accountName}.json`)) {
            console.error(chalk.red('Conta já existe, escolha outro nome!'))
            return buildAccount()
        }

        fs.writeFileSync(
            `accounts/${accountName}.json`,
            '{"balance": 0}',
            (err) => console.log(err)
        )

        console.log(chalk.green(`Parabéns, a sua conta ${accountName} foi criada com sucesso!`))
        operation()
    }).catch((err) => console.log(err))
}

function deposit() {
    inquirer.prompt([
        {
            name: 'accountName',
            message: 'Qual o nome da sua conta?'
        }
    ]).then((answer) => {
        const accountName = answer.accountName

        if (!checkAccount(accountName)) {
            return deposit()
        }

        inquirer.prompt([
            {
                name: 'amount',
                message: 'Quanto você deseja depositar?'
            }
        ]).then((answer) => {
            const amount = answer.amount
            addAmount(accountName, amount)
            operation()
        }).catch((err) => console.log(err))
    })
}

function checkAccount(accountName) {
    if (!fs.existsSync(`accounts/${accountName}.json`)) {
        console.log(chalk.red('Esta conta não existe, escolha outro nome!'))
        return false
    }
    return true
}

function addAmount(accountName, amount) {
    const accountData = getAccount(accountName)

    if (!amount || isNaN(parseFloat(amount))) {
        console.log(chalk.red('Ocorreu um erro, tente novamente!'))
        return deposit()
    }

    accountData.balance = parseFloat(amount) + parseFloat(accountData.balance)

    fs.writeFileSync(`accounts/${accountName}.json`, JSON.stringify(accountData))
    console.log(chalk.green(`Foi depositado o valor de R$${amount} na sua conta!`))
}

function getAccount(accountName) {
    const accountJSON = fs.readFileSync(`accounts/${accountName}.json`, { encoding: 'utf8' })
    return JSON.parse(accountJSON)
}

// Funções que faltavam para o menu funcionar 100%
function getAccountBalance() {
    inquirer.prompt([{ name: 'accountName', message: 'Qual o nome da conta?' }])
    .then((answer) => {
        if (!checkAccount(answer.accountName)) return getAccountBalance()
        const accountData = getAccount(answer.accountName)
        console.log(chalk.bgBlue.black(`Olá, o saldo da sua conta é R$${accountData.balance}`))
        operation()
    })
}

function withdraw() {
    inquirer.prompt([{ name: 'accountName', message: 'Qual o nome da conta?' }])
    .then((answer) => {
        const accountName = answer.accountName
        if (!checkAccount(accountName)) return withdraw()
        
        inquirer.prompt([{ name: 'amount', message: 'Quanto você deseja sacar?' }])
        .then((answer) => {
            const amount = answer.amount
            const accountData = getAccount(accountName)
            if (accountData.balance < amount) {
                console.log(chalk.red('Saldo insuficiente!'))
            } else {
                accountData.balance -= parseFloat(amount)
                fs.writeFileSync(`accounts/${accountName}.json`, JSON.stringify(accountData))
                console.log(chalk.green(`Saque de R$${amount} realizado!`))
            }
            operation()
        })
    })
}