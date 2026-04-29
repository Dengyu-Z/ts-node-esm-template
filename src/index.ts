import Agent from './Agent'
import MCPClient from "./MCPClient"
import EmbeddingRetrivers from './EmbeddingRetrivers';
import path from 'path'
import fs from 'fs'

const currentDir=process.cwd()

const fetchMCP =new MCPClient('fetch','uvx',['mcp-server-fetch'])
const fileMCP=new MCPClient('file','npx',["-y",
        "@modelcontextprotocol/server-filesystem",
        currentDir])

async function main(){
    const prompt=`根据Bret的信息，创作一个她的故事，并且把她的故事保存到${currentDir}/Bret.md，要包含她的基本信息和故事`
    const context=await retrieveContext(prompt)

    const agent=new Agent("openai/sora-2-pro",[fetchMCP,fileMCP],'',context)
    await agent.init()
    const response=await agent.invoke(prompt)
    console.log(response)
    await agent.close()
}

async function retrieveContext(prompt:string){
    const embeddingRetriver=new EmbeddingRetrivers('BAAI/bge-m3')
    const knowledgeDir=path.join(process.cwd(),'knowledge')
    const files=fs.readdirSync(knowledgeDir)
    for(const file of files){
        const content=fs.readFileSync(path.join(knowledgeDir,file),'utf-8')
        await embeddingRetriver.embedDocument(content)
    }
    const context=await embeddingRetriver.retrieve('如何使用MCP')
    console.log(context)
    return context.map(item=>item.document).join('\n')
}
main()