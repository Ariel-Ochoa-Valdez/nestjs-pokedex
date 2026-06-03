import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreatePokemonDto } from './dto/create-pokemon.dto';
import { UpdatePokemonDto } from './dto/update-pokemon.dto';
import { isValidObjectId, Model } from 'mongoose';
import { Pokemon } from './entities/pokemon.entity';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class PokemonService {

  
  constructor(
    @InjectModel(Pokemon.name)
    private readonly pokemonModel:Model<Pokemon>
  ) {}


 async  create(createPokemonDto: CreatePokemonDto) {

  try {
      const pokemon = await this.pokemonModel.create(createPokemonDto);
      return pokemon;
    
  } catch (error: any) {
    this.handleExceptions(error);
    
  }

  
  }

  findAll() {
    return this.pokemonModel.find();
  }

  async findOne(id: string) {
let pokemon: Pokemon | null = null;
    if(!isNaN(+id)){
      pokemon = await this.pokemonModel.findOne({no:+id});
    }

    // if(!pokemon){ throw new NotFoundException(`Pokemon with id, name or no ${id} not found`)};

    //idmongo
    if(isValidObjectId(id)){
      pokemon = await this.pokemonModel.findById(id);
    }

    // if(!pokemon){ throw new NotFoundException(`Pokemon with id, name or no ${id} not found`)};

    if(!pokemon){
      pokemon = await this.pokemonModel.findOne({name:id.toLowerCase().trim()});
    }

    return pokemon;
  }

  async update(id: string, updatePokemonDto: UpdatePokemonDto) {
    const  pokemon = await this.findOne(id);


    try {
      if(updatePokemonDto.name){
        updatePokemonDto.name = updatePokemonDto.name.toLowerCase().trim();
      }
      await pokemon?.updateOne(updatePokemonDto);
   
      return {...pokemon?.toJSON(), ...updatePokemonDto}; ;
      
    } catch (error:any) {
      this.handleExceptions(error);

    }



  }

   async remove(id: string) {
    
    const pokemon = await this.findOne(id);

    await pokemon?.deleteOne();


  }







  private handleExceptions(error:any){
    if (error.code === 11000) {
      throw new BadRequestException(`Pokemon exists in db ${JSON.stringify(error.keyValue)}`);
    }
    console.log(error);
    throw new InternalServerErrorException("cant create pokemon -check server logs");
  }

}
